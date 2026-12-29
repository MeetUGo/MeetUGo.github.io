import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import uuid

SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "migrate_legacy_exports.py"
SPEC = importlib.util.spec_from_file_location("legacy_import", SCRIPT_PATH)
legacy = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(legacy)


def oid(value):
    return {"$oid": value}


def date(value):
    return {"$date": value}


def write_json(root, name, value):
    (root / f"{name}.json").write_text(json.dumps(value), encoding="utf-8")


class LegacyMigrationTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.root = Path(self.temp_dir.name)
        hash_old = "$2b$12$" + "a" * 53
        hash_new = "$2b$12$" + "b" * 53
        self.users = [
            {
                "_id": oid("1" * 24), "email": "Merge@example.com", "password": hash_old,
                "createdAt": date("2019-01-01T00:00:00Z"),
                "name": {"first": "Older", "last": "Person"}, "company": "Legacy Co",
                "friends": [oid("3" * 24)], "resetPasswordKey": "must-not-be-retained", "isAdmin": True,
            },
            {
                "_id": oid("2" * 24), "email": "merge@example.com", "password": hash_new,
                "createdAt": date("2020-01-01T00:00:00Z"),
                "name": {"first": "Newer", "last": "Person"}, "phone": "0123456",
                "friends": [oid("3" * 24)], "resetPasswordKey": "also-must-not-be-retained", "isAdmin": True,
            },
            {
                "_id": oid("3" * 24), "email": "friend@example.com", "password": hash_old,
                "createdAt": date("2019-06-01T00:00:00Z"), "name": {"first": "Friend", "last": "Member"},
                "friends": [oid("1" * 24)],
            },
        ]
        event_time = date("2019-05-01T09:00:00Z")
        self.events = [
            {
                "_id": oid("a" * 24), "author": oid("2" * 24), "eventTitle": "Archived event",
                "eventTime": event_time, "eventAdress": "Test location", "eventIntroduction": "<p>Details</p>",
                "createdAt": date("2019-04-01T00:00:00Z"), "changedAt": date("2019-04-02T00:00:00Z"),
            },
            {
                "_id": oid("b" * 24), "eventTitle": "No author event", "eventTime": event_time,
                "createdAt": date("2019-04-01T00:00:00Z"),
            },
        ]
        self.calendars = [
            {
                "_id": oid("c" * 24), "who": oid("1" * 24), "event": oid("a" * 24),
                "class": "Event", "attending": True, "title": "Archived event", "time": event_time,
                "createdAt": date("2019-04-10T00:00:00Z"),
            },
            {
                "_id": oid("d" * 24), "who": oid("2" * 24), "event": oid("a" * 24),
                "class": "Event", "attending": True, "title": "Archived event", "time": event_time,
                "createdAt": date("2019-04-11T00:00:00Z"),
            },
            {
                "_id": oid("e" * 24), "who": oid("3" * 24), "event": oid("b" * 24),
                "class": "Event", "attending": True, "title": "No author event", "time": event_time,
            },
            {
                "_id": oid("f" * 24), "who": oid("3" * 24), "class": "Private Schedule",
                "attending": True, "title": "Private item", "time": event_time,
            },
        ]
        collections = {
            "users": self.users,
            "events": self.events,
            "calendars": self.calendars,
            "exhibitions": [{"_id": oid("4" * 24), "title": "Archive only"}],
            "discovers": [{"_id": oid("5" * 24), "title": "Article"}],
            "discovercategories": [], "eventcities": [], "app_updates": [],
            "enquiries": [], "forms": [], "postcategories": [], "posts": [],
        }
        for name, rows in collections.items():
            write_json(self.root, name, rows)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_email_merge_maps_both_ids_and_keeps_newer_password_with_combined_profile(self):
        bundle = legacy.build_import(self.root)
        self.assertEqual(len(bundle["accounts"]), 2)
        self.assertEqual(bundle["counts"]["legacy_duplicate_email_groups"], 1)
        merged_id = bundle["source_user_map"]["1" * 24]
        self.assertEqual(merged_id, bundle["source_user_map"]["2" * 24])
        merged = next(account for account in bundle["accounts"] if account["normalized_email"] == "merge@example.com")
        self.assertEqual(merged["password_hash"], self.users[1]["password"])
        self.assertEqual(merged["profile_data"]["company"], "Legacy Co")
        self.assertEqual(merged["profile_data"]["phone"], "0123456")
        self.assertNotIn("resetPasswordKey", bundle["archives"][0]["payload"])
        self.assertNotIn("isAdmin", bundle["archives"][0]["payload"])

    def test_event_calendar_and_friend_crosswalks_are_preserved_without_publication(self):
        bundle = legacy.build_import(self.root)
        self.assertEqual(len(bundle["plans"]), 1)
        self.assertEqual(bundle["plans"][0]["status"], "archived")
        self.assertEqual(len(bundle["rsvps"]), 1)
        self.assertEqual(len(bundle["personal_plans"]), 1)
        self.assertEqual(len(bundle["friendships"]), 1)
        calendar_targets = [row for row in bundle["id_map"] if row["source_collection"] == "calendars"]
        self.assertEqual(len(calendar_targets), 4)
        self.assertEqual(len({row["legacy_id"] for row in calendar_targets}), 4)
        authored_event = next(row for row in bundle["id_map"] if row["source_collection"] == "events" and row["legacy_id"] == "a" * 24)
        missing_author_event = next(row for row in bundle["id_map"] if row["source_collection"] == "events" and row["legacy_id"] == "b" * 24)
        self.assertEqual(authored_event["target_table"], "public.companion_plans")
        self.assertEqual(missing_author_event["target_table"], "private.legacy_archive_records")

    def test_existing_email_override_is_used_before_relationship_ids_are_built(self):
        existing_id = uuid.UUID("2d6879b0-2cf9-42d8-b4e0-dc6f78ef9540")
        bundle = legacy.build_import(self.root, {"merge@example.com": existing_id})
        self.assertEqual(bundle["source_user_map"]["1" * 24], existing_id)
        self.assertEqual(bundle["source_user_map"]["2" * 24], existing_id)
        self.assertEqual(sum(not account["existing_target"] for account in bundle["accounts"]), 1)
        self.assertTrue(all(row["created_by"] in {existing_id, bundle["source_user_map"]["3" * 24]} for row in bundle["plans"]))


if __name__ == "__main__":
    unittest.main()
