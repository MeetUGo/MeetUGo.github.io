#!/usr/bin/env python3
"""Safely import the attached Mongo/Keystone JSON exports into MeetUGo Alpha.

Default mode is a local, read-only preflight. The write path is deliberately
separate: apply the support migration first, install psycopg 3, set
SUPABASE_DB_URL in the trusted shell (never paste it into chat), then run with
--apply. One database transaction covers all writes and aborts on collisions.
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import sys
import uuid
from typing import Any
from urllib.parse import urlsplit

MIGRATION_KEY = "meetugo_legacy_json_exports_v1"
UUID_NAMESPACE = uuid.UUID("d2b9d99f-c371-4af5-9c56-3e5ed1a48743")
ZERO_UUID = uuid.UUID("00000000-0000-0000-0000-000000000000")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+$")
BCRYPT_RE = re.compile(r"^\$2[abxy]\$\d{2}\$[./A-Za-z0-9]{53}$")
PROFILE_FIELDS = (
    ("company", "company"),
    ("contactEmail", "contact_email"),
    ("countryCode", "country_code"),
    ("introduction", "introduction"),
    ("phone", "phone"),
    ("position", "position"),
    ("type", "legacy_type"),
    ("userName", "user_name"),
)


class MigrationError(RuntimeError):
    """Raised when a source or target precondition is not safe to continue."""


class PlainText(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        self.parts.append(data)


def mongo_id(value: Any) -> str | None:
    if isinstance(value, dict):
        value = value.get("$oid") or value.get("_id") or value.get("id")
    if value is None:
        return None
    if isinstance(value, str):
        value = value.strip()
        return value or None
    return None


def mongo_datetime(value: Any) -> dt.datetime | None:
    if isinstance(value, dict):
        value = value.get("$date")
    if isinstance(value, (int, float)):
        value = dt.datetime.fromtimestamp(value / 1000, tz=dt.timezone.utc)
    if not isinstance(value, str) or not value.strip():
        return None
    try:
        parsed = dt.datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=dt.timezone.utc)
    return parsed.astimezone(dt.timezone.utc)


def compact_text(value: Any, limit: int) -> str:
    if value is None:
        return ""
    parser = PlainText()
    try:
        parser.feed(str(value))
        parser.close()
        text = " ".join(" ".join(parser.parts).split())
    except Exception:
        text = " ".join(html.unescape(str(value)).split())
    return text[:limit]


def is_nonempty(value: Any) -> bool:
    if value is None:
        return False
    if isinstance(value, str):
        return bool(value.strip())
    if isinstance(value, (dict, list, tuple, set)):
        return bool(value)
    return True


def safe_http_url(value: Any, max_length: int = 2000) -> str | None:
    if not isinstance(value, str):
        return None
    candidate = value.strip()
    if len(candidate) > max_length or any(ch in candidate for ch in "\r\n"):
        return None
    try:
        parts = urlsplit(candidate)
        _ = parts.port  # Force validation of a malformed port.
    except ValueError:
        return None
    if parts.scheme.lower() not in {"http", "https"} or not parts.hostname or parts.username or parts.password:
        return None
    return candidate


def deterministic_uuid(kind: str, key: str) -> uuid.UUID:
    return uuid.uuid5(UUID_NAMESPACE, f"meetugo:{kind}:{key}")


def read_rows(root: Path, collection: str) -> list[dict[str, Any]]:
    path = root / f"{collection}.json"
    if not path.is_file():
        raise MigrationError(f"Required export file is missing: {collection}.json")
    try:
        rows = json.loads(path.read_text(encoding="utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise MigrationError(f"Could not parse {collection}.json: {exc}") from exc
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise MigrationError(f"Expected {collection}.json to contain a JSON array of objects")
    return rows


def safe_profile_payload(user: dict[str, Any]) -> dict[str, Any]:
    """Retain non-credential profile/source fields without the password/reset/admin flags."""
    excluded = {
        "_id", "__v", "email", "password", "resetPasswordKey", "isAdmin",
        "isProtected", "isVerified", "createdAt", "changedAt",
    }
    return {key: value for key, value in user.items() if key not in excluded}


def build_users(
    rows: list[dict[str, Any]],
    existing_email_to_id: dict[str, uuid.UUID] | None = None,
) -> tuple[list[dict[str, Any]], dict[str, uuid.UUID], int]:
    groups: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    seen_ids: set[str] = set()
    for row in rows:
        legacy_id = mongo_id(row.get("_id"))
        email = row.get("email")
        if not legacy_id or legacy_id in seen_ids:
            raise MigrationError("A user is missing a unique Mongo id")
        seen_ids.add(legacy_id)
        if not isinstance(email, str) or not EMAIL_RE.fullmatch(email.strip()):
            raise MigrationError("A user email is empty or malformed; no writes were attempted")
        normalized = email.strip().lower()
        groups[normalized].append(row)

    accounts: list[dict[str, Any]] = []
    source_to_account: dict[str, uuid.UUID] = {}
    existing_email_to_id = existing_email_to_id or {}
    duplicate_group_count = sum(1 for records in groups.values() if len(records) > 1)
    for normalized, records in sorted(groups.items()):
        ordered = sorted(
            records,
            key=lambda row: (mongo_datetime(row.get("createdAt")) or dt.datetime.min.replace(tzinfo=dt.timezone.utc), mongo_id(row.get("_id")) or ""),
        )
        newest = ordered[-1]
        password_hash = newest.get("password")
        if not isinstance(password_hash, str) or not BCRYPT_RE.fullmatch(password_hash):
            raise MigrationError("A selected legacy password hash is not bcrypt; no writes were attempted")
        created_at = next((mongo_datetime(row.get("createdAt")) for row in ordered if mongo_datetime(row.get("createdAt"))), None)
        if created_at is None:
            raise MigrationError("A user group is missing a valid creation timestamp")

        merged_name: dict[str, str] = {}
        for name_part in ("first", "last"):
            for record in reversed(ordered):
                candidate = (record.get("name") or {}).get(name_part) if isinstance(record.get("name"), dict) else None
                if is_nonempty(candidate):
                    merged_name[name_part] = str(candidate).strip()
                    break
        display_name = " ".join(part for part in (merged_name.get("first"), merged_name.get("last")) if part).strip()
        if not display_name:
            display_name = normalized.split("@", 1)[0]
        display_name = display_name[:80] or "MeetUGo member"

        merged: dict[str, Any] = {}
        for source_key, target_key in PROFILE_FIELDS:
            for record in reversed(ordered):
                candidate = record.get(source_key)
                if is_nonempty(candidate):
                    merged[target_key] = candidate
                    break
        if merged_name:
            merged["name"] = merged_name
        picture = next((record.get("profilePic") for record in reversed(ordered) if isinstance(record.get("profilePic"), dict) and record.get("profilePic")), None)
        avatar_url = safe_http_url((picture or {}).get("url"), 2048) if picture else None
        if picture:
            merged["profile_picture"] = picture

        existing_target_id = existing_email_to_id.get(normalized)
        target_id = existing_target_id or deterministic_uuid("user", normalized)
        account = {
            "normalized_email": normalized,
            "email": str(newest["email"]).strip(),
            "password_hash": password_hash,
            "target_id": target_id,
            "existing_target": existing_target_id is not None,
            "created_at": created_at,
            "display_name": display_name,
            "avatar_url": avatar_url,
            "profile_data": merged,
            "source_ids": [mongo_id(record.get("_id")) for record in ordered],
            "source_records": ordered,
        }
        accounts.append(account)
        for record in ordered:
            source_to_account[mongo_id(record.get("_id")) or ""] = target_id
    return accounts, source_to_account, duplicate_group_count


def archive_id(collection: str, legacy_id: str) -> uuid.UUID:
    return deterministic_uuid("archive", f"{collection}:{legacy_id}")


def build_import(root: Path, existing_email_to_id: dict[str, uuid.UUID] | None = None) -> dict[str, Any]:
    source_users = read_rows(root, "users")
    events = read_rows(root, "events")
    calendars = read_rows(root, "calendars")
    exhibitions = read_rows(root, "exhibitions")
    discovers = read_rows(root, "discovers")
    discovercategories = read_rows(root, "discovercategories")
    eventcities = read_rows(root, "eventcities")
    app_updates = read_rows(root, "app_updates")
    # Empty non-credential collections are validated and included if a future export has rows.
    other_rows = {name: read_rows(root, name) for name in ("enquiries", "forms", "postcategories", "posts")}

    accounts, user_map, duplicate_group_count = build_users(source_users, existing_email_to_id)
    for collection, rows in (("events", events), ("calendars", calendars), ("exhibitions", exhibitions), ("discovers", discovers), ("discovercategories", discovercategories), ("eventcities", eventcities), ("app_updates", app_updates), *other_rows.items()):
        ids = [mongo_id(row.get("_id")) for row in rows]
        if any(not item for item in ids) or len(set(ids)) != len(ids):
            raise MigrationError(f"{collection} contains a missing or duplicate source id")

    archives: dict[tuple[str, str], dict[str, Any]] = {}
    id_map: list[dict[str, Any]] = []

    def add_archive(collection: str, legacy_id: str, payload: dict[str, Any]) -> uuid.UUID:
        key = (collection, legacy_id)
        if key in archives:
            raise MigrationError(f"Duplicate archive source id in {collection}")
        identifier = archive_id(collection, legacy_id)
        archives[key] = {"id": identifier, "source_collection": collection, "legacy_id": legacy_id, "payload": payload}
        return identifier

    # Store a redacted per-record profile snapshot for audit. Never archive password hashes,
    # reset keys, email addresses, legacy admin flags, or old token collections.
    profile_archive_by_id: dict[str, uuid.UUID] = {}
    for user in source_users:
        legacy_id = mongo_id(user.get("_id")) or ""
        profile_archive_by_id[legacy_id] = add_archive("legacy_user_profiles", legacy_id, safe_profile_payload(user))
        id_map.append({
            "source_collection": "users", "legacy_id": legacy_id, "target_table": "auth.users",
            "target_id": user_map[legacy_id], "target_key": None,
            "archive_record_id": profile_archive_by_id[legacy_id],
        })

    plans: list[dict[str, Any]] = []
    event_target: dict[str, uuid.UUID] = {}
    for event in events:
        legacy_id = mongo_id(event.get("_id")) or ""
        author_id = mongo_id(event.get("author"))
        start = mongo_datetime(event.get("eventTime"))
        title = compact_text(event.get("eventTitle"), 90)
        created_at = mongo_datetime(event.get("createdAt")) or start
        raw_archive_id = add_archive("events", legacy_id, event)
        if author_id and author_id in user_map and start and title:
            plan_id = deterministic_uuid("companion-plan", legacy_id)
            plans.append({
                "id": plan_id,
                "created_by": user_map[author_id],
                "title": title,
                "starts_at": start,
                "location": compact_text(event.get("eventAdress"), 120),
                "description": compact_text(event.get("eventIntroduction"), 500),
                "source_url": safe_http_url(event.get("ticketLink")),
                "status": "archived",
                "created_at": created_at,
                "updated_at": mongo_datetime(event.get("changedAt")) or created_at,
            })
            event_target[legacy_id] = plan_id
            target_table, target_id = "public.companion_plans", plan_id
        else:
            target_table, target_id = "private.legacy_archive_records", raw_archive_id
        id_map.append({
            "source_collection": "events", "legacy_id": legacy_id, "target_table": target_table,
            "target_id": target_id, "target_key": None, "archive_record_id": raw_archive_id,
        })

    rsvp_groups: dict[tuple[uuid.UUID, uuid.UUID], list[dict[str, Any]]] = collections.defaultdict(list)
    personal_plans: list[dict[str, Any]] = []
    calendar_targets: dict[str, tuple[str, uuid.UUID]] = {}
    calendar_archive_ids: dict[str, uuid.UUID] = {}
    for calendar in calendars:
        legacy_id = mongo_id(calendar.get("_id")) or ""
        user_legacy_id = mongo_id(calendar.get("who"))
        event_legacy_id = mongo_id(calendar.get("event"))
        raw_archive_id = add_archive("calendars", legacy_id, calendar)
        calendar_archive_ids[legacy_id] = raw_archive_id
        calendar_time = mongo_datetime(calendar.get("time"))
        user_target_id = user_map.get(user_legacy_id or "")
        if event_legacy_id in event_target and user_target_id and calendar_time and calendar.get("attending") is True:
            rsvp_groups[(user_target_id, event_target[event_legacy_id])].append(calendar)
        elif not event_legacy_id and user_target_id and calendar_time and compact_text(calendar.get("title"), 90):
            personal_id = deterministic_uuid("personal-plan", legacy_id)
            created_at = mongo_datetime(calendar.get("createdAt")) or calendar_time
            personal_plans.append({
                "id": personal_id,
                "user_id": user_target_id,
                "title": compact_text(calendar.get("title"), 90),
                "starts_at": calendar_time,
                "location": compact_text(calendar.get("location"), 120),
                "description": compact_text(calendar.get("description"), 500),
                "created_at": created_at,
                "updated_at": mongo_datetime(calendar.get("changedAt")) or created_at,
            })
            calendar_targets[legacy_id] = ("public.personal_plans", personal_id)
        else:
            calendar_targets[legacy_id] = ("private.legacy_archive_records", raw_archive_id)

    rsvps: list[dict[str, Any]] = []
    for (user_id, plan_id), source_rows in sorted(rsvp_groups.items(), key=lambda pair: (pair[0][0].int, pair[0][1].int)):
        rsvp_id = deterministic_uuid("companion-rsvp", f"{user_id}:{plan_id}")
        timestamps = [mongo_datetime(row.get("createdAt")) for row in source_rows]
        created_at = min((value for value in timestamps if value), default=mongo_datetime(source_rows[0].get("time")))
        rsvps.append({
            "id": rsvp_id, "plan_id": plan_id, "user_id": user_id, "intent": "going",
            "companion_visible": False, "created_at": created_at,
            "updated_at": created_at,
        })
        for row in source_rows:
            calendar_id = mongo_id(row.get("_id")) or ""
            calendar_targets[calendar_id] = ("public.companion_rsvps", rsvp_id)

    for calendar in calendars:
        legacy_id = mongo_id(calendar.get("_id")) or ""
        target = calendar_targets.get(legacy_id)
        if target is None:
            target = ("private.legacy_archive_records", calendar_archive_ids[legacy_id])
        id_map.append({
            "source_collection": "calendars", "legacy_id": legacy_id, "target_table": target[0],
            "target_id": target[1], "target_key": None,
            "archive_record_id": calendar_archive_ids[legacy_id],
        })

    # Full non-user source records stay in a non-exposed schema for audit and exact recovery.
    archive_collection_rows = {
        "exhibitions": exhibitions,
        "discovers": discovers,
        "discovercategories": discovercategories,
        "eventcities": eventcities,
        "app_updates": app_updates,
        **other_rows,
    }
    for collection, rows in archive_collection_rows.items():
        for row in rows:
            legacy_id = mongo_id(row.get("_id")) or ""
            raw_archive_id = add_archive(collection, legacy_id, row)
            id_map.append({
                "source_collection": collection, "legacy_id": legacy_id,
                "target_table": "private.legacy_archive_records", "target_id": raw_archive_id,
                "target_key": None, "archive_record_id": raw_archive_id,
            })

    # Only mutually referenced, non-self legacy friendships become current friendships.
    # One-way, dangling, self, and collapsed duplicate-account references remain private archive data.
    directed_targets: set[tuple[uuid.UUID, uuid.UUID]] = set()
    source_edges: list[tuple[str, int, str | None, uuid.UUID | None, uuid.UUID | None]] = []
    for user in source_users:
        source_id = mongo_id(user.get("_id")) or ""
        source_target = user_map[source_id]
        friends = user.get("friends") if isinstance(user.get("friends"), list) else []
        for index, friend in enumerate(friends):
            friend_id = mongo_id(friend)
            friend_target = user_map.get(friend_id or "")
            source_edges.append((source_id, index, friend_id, source_target, friend_target))
            if friend_target and friend_target != source_target:
                directed_targets.add((source_target, friend_target))
    friendship_pairs: set[tuple[uuid.UUID, uuid.UUID]] = set()
    for source_id, _, friend_id, source_target, friend_target in source_edges:
        if friend_target and source_target and friend_target != source_target and (friend_target, source_target) in directed_targets:
            friendship_pairs.add(tuple(sorted((source_target, friend_target))))
    friendship_rows = [{"user_low": low, "user_high": high} for low, high in sorted(friendship_pairs, key=lambda pair: (pair[0].int, pair[1].int))]
    for source_id, index, friend_id, source_target, friend_target in source_edges:
        edge_legacy_id = f"{source_id}:{index}:{friend_id or 'missing'}"
        if friend_target and source_target and friend_target != source_target and (friend_target, source_target) in directed_targets:
            low, high = sorted((source_target, friend_target))
            id_map.append({
                "source_collection": "friend_edges", "legacy_id": edge_legacy_id,
                "target_table": "public.friendships", "target_id": None,
                "target_key": {"user_low": str(low), "user_high": str(high)}, "archive_record_id": None,
            })
        else:
            if friend_target is None:
                reason = "dangling_reference"
            elif friend_target == source_target:
                reason = "self_or_merged_duplicate_account"
            else:
                reason = "one_way_reference"
            edge_archive_id = add_archive("legacy_friend_edges", edge_legacy_id, {
                "source_user_id": source_id, "friend_user_id": friend_id, "reason": reason,
            })
            id_map.append({
                "source_collection": "friend_edges", "legacy_id": edge_legacy_id,
                "target_table": "private.legacy_archive_records", "target_id": edge_archive_id,
                "target_key": None, "archive_record_id": edge_archive_id,
            })

    if len({(row["source_collection"], row["legacy_id"]) for row in id_map}) != len(id_map):
        raise MigrationError("The legacy ID crosswalk contains duplicate source keys")

    counts = {
        "legacy_user_records": len(source_users),
        "legacy_accounts_after_email_merge": len(accounts),
        "legacy_duplicate_email_groups": duplicate_group_count,
        "email_domains_without_dot": sum(1 for account in accounts if "." not in account["normalized_email"].split("@", 1)[-1]),
        "auth_user_records_after_email_merge": len(accounts),
        "new_auth_users_before_target_overlap_check": sum(1 for account in accounts if not account["existing_target"]),
        "authored_archived_companion_plans": len(plans),
        "historical_companion_rsvps": len(rsvps),
        "private_personal_plans": len(personal_plans),
        "mutual_friendships": len(friendship_rows),
        "archive_records": len(archives),
        "legacy_id_map_rows": len(id_map),
        "exhibitions_archived": len(exhibitions),
        "discovers_archived": len(discovers),
        "calendar_records": len(calendars),
        "event_records": len(events),
        "password_reset_keys_imported": 0,
        "legacy_tokens_imported": 0,
        "legacy_admin_roles_granted": 0,
    }
    return {
        "accounts": accounts,
        "source_user_map": user_map,
        "plans": plans,
        "rsvps": rsvps,
        "personal_plans": personal_plans,
        "friendships": friendship_rows,
        "archives": list(archives.values()),
        "id_map": id_map,
        "counts": counts,
    }


def import_with_database(root: Path, database_url: str) -> dict[str, int]:
    try:
        import psycopg
        from psycopg.types.json import Jsonb
    except ImportError as exc:
        raise MigrationError("Apply mode needs psycopg 3. Install it with: python -m pip install 'psycopg[binary]>=3.2,<4'") from exc

    now = dt.datetime.now(dt.timezone.utc)
    with psycopg.connect(database_url) as connection:
        with connection.cursor() as cursor:
            cursor.execute("SET LOCAL lock_timeout = '5s'")
            cursor.execute("SET LOCAL statement_timeout = '180s'")

            source_users = read_rows(root, "users")
            normalized_emails = sorted({str(row.get("email", "")).strip().lower() for row in source_users})
            cursor.execute(
                "SELECT id, lower(btrim(email)) FROM auth.users WHERE lower(btrim(email)) = ANY(%s)",
                (normalized_emails,),
            )
            existing_by_email: dict[str, uuid.UUID] = {}
            for target_id, normalized in cursor.fetchall():
                if normalized in existing_by_email:
                    raise MigrationError("More than one target Auth user matches a legacy email; no writes were committed")
                existing_by_email[normalized] = target_id

            # Resolve any existing email overlap before building relationship IDs so every
            # downstream foreign key and legacy-ID mapping points at the preserved target user.
            bundle = build_import(root, existing_by_email)
            accounts = bundle["accounts"]
            new_accounts = [account for account in accounts if not account["existing_target"]]
            new_account_ids = [account["target_id"] for account in new_accounts]

            cursor.execute("""SELECT status FROM private.legacy_migration_runs WHERE migration_key = %s""", (MIGRATION_KEY,))
            existing_run = cursor.fetchone()
            if existing_run:
                raise MigrationError(f"Migration key already exists with status {existing_run[0]}; refusing a second import")

            for account in accounts:
                if account["existing_target"]:
                    cursor.execute("SELECT 1 FROM public.profiles WHERE id=%s", (account["target_id"],))
                    if not cursor.fetchone():
                        raise MigrationError("An existing email match has no profile row; refusing to alter that target account")
            if new_account_ids:
                cursor.execute("SELECT id FROM auth.users WHERE id = ANY(%s)", (new_account_ids,))
                if cursor.fetchall():
                    raise MigrationError("A deterministic legacy user UUID collides with an existing Auth user; no writes were committed")

            def assert_ids_absent(table: str, ids: list[uuid.UUID]) -> None:
                if not ids:
                    return
                cursor.execute(f"SELECT id FROM {table} WHERE id = ANY(%s)", (ids,))
                if cursor.fetchall():
                    raise MigrationError(f"Generated IDs already exist in {table}; no writes were committed")

            assert_ids_absent("public.companion_plans", [row["id"] for row in bundle["plans"]])
            assert_ids_absent("public.companion_rsvps", [row["id"] for row in bundle["rsvps"]])
            assert_ids_absent("public.personal_plans", [row["id"] for row in bundle["personal_plans"]])

            if not all(account["existing_target"] for account in accounts):
                cursor.execute("""SELECT column_name FROM information_schema.columns
                                  WHERE table_schema='public' AND table_name='profiles'
                                    AND column_name='legacy_profile_data'""")
                if not cursor.fetchone():
                    raise MigrationError("Apply the legacy import support migration before importing data")
            cursor.execute("""SELECT to_regclass('private.legacy_archive_records'),
                                     to_regclass('private.legacy_migration_id_map')""")
            if cursor.fetchone() != ("private.legacy_archive_records", "private.legacy_migration_id_map"):
                raise MigrationError("Private import tables are missing; apply the support migration first")
            cursor.execute("SELECT count(*) FROM private.legacy_migration_id_map")
            if cursor.fetchone()[0] != 0:
                raise MigrationError("The legacy ID map is not empty; refusing to mix this import with existing migration data")

            cursor.execute(
                "INSERT INTO private.legacy_migration_runs (migration_key, source_name, status, started_at, counts) VALUES (%s, %s, 'running', %s, %s)",
                (MIGRATION_KEY, "attached legacy JSON exports", now, Jsonb(bundle["counts"])),
            )

            cursor.executemany(
                "INSERT INTO private.legacy_archive_records (id, source_collection, legacy_id, payload) VALUES (%s, %s, %s, %s)",
                [(
                    row["id"], row["source_collection"], row["legacy_id"], Jsonb(row["payload"]),
                ) for row in bundle["archives"]],
            )

            new_accounts = [account for account in accounts if not account["existing_target"]]
            cursor.executemany(
                """INSERT INTO auth.users
                   (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                    raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
                   VALUES (%s, %s, 'authenticated', 'authenticated', %s, %s, %s, %s, %s, %s, %s)""",
                [(
                    ZERO_UUID, account["target_id"], account["email"], account["password_hash"], now,
                    Jsonb({"provider": "email", "providers": ["email"]}),
                    Jsonb({"display_name": account["display_name"], "locale": "en"}),
                    account["created_at"], now,
                ) for account in new_accounts],
            )
            cursor.executemany(
                """INSERT INTO auth.identities
                   (provider_id, user_id, identity_data, provider, created_at, updated_at)
                   VALUES (%s, %s, %s, 'email', %s, %s)""",
                [(
                    str(account["target_id"]), account["target_id"],
                    Jsonb({"sub": str(account["target_id"]), "email": account["email"], "email_verified": True, "phone_verified": False}),
                    now, now,
                ) for account in new_accounts],
            )

            # The auth trigger creates profiles. New users receive the merged legacy data;
            # a matching pre-existing target account receives only this new supplemental
            # column if it is still empty—its password and existing profile fields are untouched.
            cursor.executemany(
                """UPDATE public.profiles
                   SET display_name=%s, avatar_url=%s, locale='en', role='member',
                       legacy_profile_data=%s, created_at=%s, updated_at=%s
                   WHERE id=%s""",
                [(
                    account["display_name"], account["avatar_url"], Jsonb(account["profile_data"]),
                    account["created_at"], now, account["target_id"],
                ) for account in new_accounts],
            )
            cursor.executemany(
                """UPDATE public.profiles
                   SET legacy_profile_data=%s
                   WHERE id=%s AND legacy_profile_data='{}'::jsonb""",
                [
                    (Jsonb(account["profile_data"]), account["target_id"])
                    for account in accounts if account["existing_target"]
                ],
            )

            cursor.executemany(
                """INSERT INTO public.companion_plans
                   (id, created_by, title, starts_at, location, description, source_url, status,
                    creator_companion_visible, time_zone, created_at, updated_at)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, false, 'UTC', %s, %s)""",
                [(
                    row["id"], row["created_by"], row["title"], row["starts_at"], row["location"],
                    row["description"], row["source_url"], row["status"], row["created_at"], row["updated_at"],
                ) for row in bundle["plans"]],
            )
            cursor.executemany(
                """INSERT INTO public.companion_rsvps
                   (id, plan_id, user_id, intent, companion_visible, created_at, updated_at)
                   VALUES (%s, %s, %s, %s, %s, %s, %s)""",
                [(
                    row["id"], row["plan_id"], row["user_id"], row["intent"],
                    row["companion_visible"], row["created_at"], row["updated_at"],
                ) for row in bundle["rsvps"]],
            )
            cursor.executemany(
                """INSERT INTO public.personal_plans
                   (id, user_id, title, starts_at, location, description, companion_visible,
                    time_zone, created_at, updated_at)
                   VALUES (%s, %s, %s, %s, %s, %s, false, 'UTC', %s, %s)""",
                [(
                    row["id"], row["user_id"], row["title"], row["starts_at"], row["location"],
                    row["description"], row["created_at"], row["updated_at"],
                ) for row in bundle["personal_plans"]],
            )
            cursor.executemany(
                "INSERT INTO public.friendships (user_low, user_high) VALUES (%s, %s) ON CONFLICT (user_low, user_high) DO NOTHING",
                [(row["user_low"], row["user_high"]) for row in bundle["friendships"]],
            )
            cursor.executemany(
                """INSERT INTO private.legacy_migration_id_map
                   (source_collection, legacy_id, target_table, target_id, target_key, archive_record_id)
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                [(
                    row["source_collection"], row["legacy_id"], row["target_table"], row["target_id"],
                    Jsonb(row["target_key"]) if row["target_key"] is not None else None,
                    row["archive_record_id"],
                ) for row in bundle["id_map"]],
            )
            cursor.execute(
                "UPDATE private.legacy_migration_runs SET status='completed', completed_at=%s, counts=%s WHERE migration_key=%s",
                (now, Jsonb({**bundle["counts"], "new_auth_users": len(new_accounts), "existing_email_matches": len(accounts) - len(new_accounts)}), MIGRATION_KEY),
            )

            result = {
                "new_auth_users": len(new_accounts),
                "existing_email_matches": len(accounts) - len(new_accounts),
                "profiles_updated_for_new_users": len(new_accounts),
                "companion_plans": len(bundle["plans"]),
                "companion_rsvps": len(bundle["rsvps"]),
                "personal_plans": len(bundle["personal_plans"]),
                "mutual_friendships_attempted": len(bundle["friendships"]),
                "archive_records": len(bundle["archives"]),
                "id_map_rows": len(bundle["id_map"]),
            }
        return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input-dir", type=Path, default=Path("/tmp/arena-coding-uploads"), help="directory containing the legacy JSON exports")
    parser.add_argument("--apply", action="store_true", help="write the validated import to Supabase (requires SUPABASE_DB_URL and the support migration)")
    args = parser.parse_args()
    try:
        if args.apply:
            database_url = os.environ.get("SUPABASE_DB_URL", "").strip()
            if not database_url:
                raise MigrationError("Set SUPABASE_DB_URL in the trusted shell; do not paste a database URL into chat or a command history")
            result = import_with_database(args.input_dir.resolve(), database_url)
            print(json.dumps({"status": "completed", "counts": result}, indent=2))
        else:
            bundle = build_import(args.input_dir.resolve())
            print(json.dumps({"status": "dry-run", "counts": bundle["counts"], "target_overlap_check": "not run; provide SUPABASE_DB_URL only in a trusted shell to apply"}, indent=2))
            print("No database connection or writes were made. Tokens/reset keys are excluded; legacy admin flags are ignored.")
        return 0
    except MigrationError as exc:
        print(f"Migration stopped safely: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
