# MeetUGo Alpha

This folder contains the first runnable product build, separate from the project's English-first overview site. Vercel is configured to serve this folder as a static application.

The app and build log support English, Traditional Chinese, and Vietnamese. On a first visit, the interface follows the browser's preferred supported language (English is the fallback); use the language selector to change it. A manual choice is saved in this browser.

## Run locally

From the repository root:

```bash
python3 -m http.server 4173 --bind 0.0.0.0 --directory app
```

Then open `http://localhost:4173/`. No package installation or build step is needed.

## Alpha 0.1 scope

- Browse the sample community and upcoming-plan cards.
- Create a local community and a local plan.
- Paste an existing public event/ticket URL to prefill details visible in the URL; optionally try reading public page metadata when the source permits browser access.
- Open imported event and ticket links on their original platform. MeetUGo does not list inventory, sell tickets, or process payments.
- Record this browser's intent as “想去” or “找人同行”.
- Review the visible development timeline at [`progress.html`](progress.html).

## Data and privacy boundary

This version has no account, MeetUGo backend, cloud sync, or shared RSVP list. It stores plans and responses in the current browser's Local Storage. When someone selects “Read details,” the browser requests the supported event page directly; the source may block cross-origin access, and no ticket purchase is made here. Other devices and browsers have separate data. Sample communities and plans are fictional interface examples; do not enter sensitive or real attendee data.

## Next milestone

Before enabling shared use, design and test account flows, invite/visibility rules, database Row Level Security, deletion/export, and a small organizer pilot. Supabase is a candidate from the proposal, not yet connected to this Alpha.
