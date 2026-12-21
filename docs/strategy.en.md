# MeetUGo product direction & strategy

**Version:** 20 Dec 2026
**Status:** archive/code review + desk research; no local customer research yet.
**Core judgment:** keep the social-calendar insight; do not compete by rebuilding another event website.

## 1. Decision brief

The original problem was not “there are no events online.” It was: **I want to go, but I do not know who will come with me; after an outing, it is difficult to turn a one-off encounter into a recurring community.** That problem may still be worth solving, but event directories, ticketing, invitation pages, friend calendars, and group tools are now widely covered by existing products.

**Product hypothesis to validate:**

> MeetUGo is a community-plans layer. It puts existing event links and member-started micro-plans into a trusted community calendar, lets people opt in to showing who wants company, helps a small group commit and attend, then makes the next recurring plan easy to start.

This is not a proven market gap. The proposed differentiation is **community density, shared intent, and repeat attendance—not the number of listings or the existence of a calendar.** Research samples are mainly U.S./U.K. and should not be projected onto Shanghai, Taiwan, Vietnam, or another city without local validation. [R1][R2]

**Recommendation:** run a 4–6 week concierge test in one city and one community the team can seed and operate. Build a web/PWA only if the test demonstrates repeat use, member-led plans, actual group formation, and willingness to pay. Do not start by rebuilding the legacy app, aggregating every event in a city, or shipping native iOS/Android.

## 2. What the old MeetUGo was

### 2.1 Original concept

The old repository README describes a project from roughly 2018–2020 built with Keystone.js. Its 13-page deck shows a broader concept than a standard event website:

- **Social Calendar + Itinerary Shop:** a personal/friends schedule plus event, movie, travel, contest, hotel, and restaurant itineraries.
- **Social value:** attend with friends, meet people before/during an event, and recommend friends based on shared attendance or interests.
- **Proposed revenue:** 20% of event registration fees, 20% of sponsorship fees, and vouchers/tokens to encourage friends to attend together.
- **Beta claims in the deck:** 10,000+ monthly views and 80% from Shanghai, among other figures. These are deck claims, not independently verified and not evidence of demand today. [R11][R12]

### 2.2 What the code implemented

- `models/Calendar.js` supports user-created schedules, public/private schedule classes, and links to `Event`/`Exhibition`; `routes/views/calendar/calendar.js` loads the signed-in person’s schedule plus some public schedules from mutual friends. This is the product’s core social-calendar seed.
- `models/Event.js` contains a title, time, city, address, image, description, external ticket URL, organizer, and RSVP-related fields. Users can submit events, which have states such as `apply`, `draft`, `published`, and `archived`.
- `models/User.js` includes friend requests/relationships and user types `person / community / official`. A community-account type exists, but the code does not show a first-class `Community`/membership-role model; social visibility appears to depend largely on friend relationships.
- `RSVP`, `Calendar`, and event sign-up flows coexist. The site also has Discover, Exhibition, blog, and contacts functionality.
- Navigation and templates include Calendar, Event, Discover, Post Event, and Contacts. A substantial part of the available supply depends on someone publishing an event. That fits your observation that organizers shared more often; code alone cannot establish why historical traffic or retention did not become sustainable.

**Product inference—not a definitive explanation of failure:** organizer supply is easier to obtain than a useful personal social calendar, which requires friends, community density, and privacy trust. The product can therefore drift toward listings while the participant-side job—“find someone to go with”—is not made into an observable, repeatable core loop.

### 2.3 What to retain and what not to copy

**Retain:** calendar context; shared activity among friends/communities; the difference between “interested” and “going”; offline connection; member-started small plans.
**Do not copy:** treating listing count as the moat; requiring every user to become a formal organizer; exposing a complete friends calendar; building a multi-category itinerary marketplace first; treating a 20% take rate, vouchers, or tokens as a validated business model.

**Code-review flags (not a full security audit):** the legacy `RSVP` model marks `event` as unique, which may prevent multiple RSVP records per event if an index is created as declared; meanwhile `Event.refreshRSVPs()` counts `Calendar` records. Some asynchronous save hooks also appear to call `next()` more than once or use undeclared globals. Do not upgrade the old code directly into production; rebuild the domain model and review privacy/data quality before any data migration. [R13]

## 3. The 2026 market: demand signals are not an empty market

### 3.1 Evidence that can inform the product

- Eventbrite’s 2026 Social Study surveyed 4,051 people aged 18–35 in the U.S. and U.K.; 89% said it matters that events connect them to their local community, and 58% said socializing need not be the main focus of an event. This supports exploring low-pressure, local, participatory formats. It is a platform-sponsored survey—not MeetUGo PMF evidence in a target city. [R1]
- A 2025 paper in *Social Psychological and Personality Science* analyzed 1,551 Eventbrite users. In-person, active, with-others, and recurring events were associated with stronger in-the-moment social connection; the effect was not consistently sustained 24 hours later. This supports testing recurring participation rather than passive browsing. It does not prove causality or revenue, and should not be used to claim an app treats loneliness. [R2]
- Meetup has been improving group/event discovery, personalized recommendations, communications, and confidence to attend. Its 2025 progress report claims a 20% increase in RSVPs from the redesigned Explore page and a 9% increase in group joins from search recommendations. These are company-reported results. The takeaway: a recommendation feed or map alone is not a defensible difference. [R3]

### 3.2 Competitor boundaries

| Category | Existing strengths (based on public product pages) | What MeetUGo should not be only |
|---|---|---|
| Eventbrite | Event discovery, event pages, ticketing, and organizer tools; free and paid tickets have different fee structures. [R7] | A copy of the event catalogue and ticketing back office. |
| Meetup | Ongoing groups, members, recurring events, calendars, and organizer tools; organizer plans vary by location/plan, while its public roadmap also focuses on community-building and confidence to attend. [R3][R4][R8] | “Create a group and schedule an event” as the differentiator. |
| Partiful | Invitations, RSVPs, guest messages, city exploration, public events, and social context about where friends are going. [R5] | A digital invitation, guest list, or social calendar alone. |
| Timeleft | Weekly small-group dinners with matching and venue operations; membership or one-off ticket options are offered, with the venue/experience part of the product. [R6] | A high-touch stranger-matching service before the labor economics are known. |
| Heylo | Community events, communication, dues, paid events, and a mix of transaction fees and subscriptions. [R9] | An organizer-only back office that recreates the supply-side bias. |

**Conclusion:** social calendars, RSVPs, groups, discovery, ticketing, and stranger matching all have established products. The potentially testable opportunity is not a feature vacuum; it is connecting **external event sources + community-level intent to go together + member-created micro-plans + repeat schedules** into one simple habit. Validate this against local products and user workflows before calling it a market gap.

## 4. Proposed product architecture

### 4.1 Positioning

**Traditional Chinese:** 不是再一個活動列表。讓人把「想去」變成「有人一起去」。
**English:** Not another event listing. Turn “I want to go” into “we’re going together.”

MeetUGo would be a community-plans layer above existing communities and event websites—not a ticketing platform or an all-city event search engine. The initial audience should not be “everyone in a city”; it should be **one interest community with recurring activities and members willing to welcome newcomers**. Possible formats include walking/running, board games, exhibitions, language exchange, or newcomer communities. Choose based on the founders’ ability to seed and operate it weekly.

### 4.2 Core loop

1. **Source:** a member shares an existing event link or starts a low-friction micro-plan (e.g. a Saturday exhibition visit or lunch walk).
2. **Community:** choose a trusted community/small circle or share a private link.
3. **Intent:** choose “save privately / looking for company / going.” If a ticket is required, checkout remains on the source platform.
4. **Group formation:** attendees are shown only with their consent. A plan can set a minimum/maximum size, waitlist, meeting point, and reminders.
5. **Attendance:** a simple check-in or host confirmation; no live location tracking.
6. **Continuation:** attendees decide whether to meet again. The community calendar highlights the next shared plan rather than an infinite content feed.

### 4.3 Suggested information architecture

- **This week:** plans being organized inside communities; prioritize “who wants to go” and “how many more people” over citywide listing volume.
- **Communities:** members, rules, hosts, rhythm, and a community calendar; members can start plans.
- **＋Start a plan:** paste an event link or create a 30-second micro-plan; do not require every participant to become a professional organizer.
- **Calendar:** confirmed plans, private saves/waitlists, and community plans the user is allowed to see; never a public view of private availability or a full personal calendar.
- **Messages/notifications:** only the notifications necessary for plans in version one. Keep using existing LINE/WhatsApp/Telegram-style conversations initially rather than shipping a public chat product.

### 4.4 Version-one scope

**Build:** share a link; create a micro-plan; express intent; join/invite to a community; shared community calendar; visibility controls; shareable plan link; reminders; basic attendance records; report/block/moderation tools.
**Defer:** large-scale event crawling; ticketing/refunds; live maps; address-book sync; unsolicited stranger DMs; recommendation algorithms; tokens; public ad feeds; full native apps.

## 5. How to learn whether this deserves development

### Step 1 — two weeks of problem interviews

Interview 15–20 likely attendees, 5 community hosts, and 2–3 event/venue partners. Do not ask only “Would you use this app?” Reconstruct the last three occasions: what they wanted to do, where they found it, how they found company, why they cancelled or missed it, and who they paid today. Map existing group chats, event sites, and calendar workflows.

### Step 2 — a 4–6 week concierge test

Choose one city, 2–3 communities, and at least two repeatable activity formats per week. Do not build a backend: manually curate links, use a form/simple page, existing community messaging, and host follow-up. Test whether members start plans themselves, whether “looking for company” increases real attendance, whether people meet again, and how many operator hours are required each week.

### Suggested initial go/no-go gates

These are **hypotheses to calibrate—not industry benchmarks**. Run a two-week baseline before changing them:

- At least 10 of 20 interviewees describe a real “I wanted to go but could not find company/coordinate time” problem from the previous month, with a weak current workaround.
- From week four, at least 50% of member-started plans receive two or more explicit commitments within 48 hours.
- At least 25% of plans are started by ordinary members, not the project team or professional organizers, with the share increasing after the first two weeks.
- Roughly 30% of first-time attendees return for another plan within 30 days; views and saves alone do not count.
- At least one community host, venue, or partner is willing to pay for a clearly stated outcome or sign a paid-pilot intention that can be tested.
- A safety response process exists and the required human operating cost has a credible path to revenue coverage.

If the product gets browsing but not intent or second attendance; if every plan depends on the team manually recruiting attendees; or if only organizers pay while members do not return, pause app development and reconsider the audience or an existing-community operations product.

## 6. Suggested 90-day sequence

| Period | Work | Deliverable / decision |
|---|---|---|
| Weeks 1–2 | Choose a city/community; interviews, supply map, alternatives, privacy/safety needs | Problem statement, first journey, baseline metrics |
| Weeks 3–6 | Concierge test; review attendance, repeat use, and host time weekly | Real formation/repeat rates and operating cost |
| Weeks 7–8 | Test at least two willingness-to-pay signals; evaluate gates | Evidence for/against payment and a go/no-go decision |
| Weeks 9–13 | Only after “go,” build a Web/PWA MVP; otherwise revise or stop | Usable MVP, privacy notice, and safety runbook |

## 7. Decisions only the founders can make

1. Which first city and seed community can you actually reach?
2. Who will invite, review, host, and handle safety incidents weekly—and for how many hours?
3. Is the first audience people in an existing community who struggle to attend, newcomers, or community hosts? Do not target all three at once.
4. Which payer should be tested first: communities, venues/brands, participants, or employers?
5. If testing in Vietnam, obtain a professional review of personal-data and cross-border cloud processing. The government legal portal records Vietnam’s Personal Data Protection Law No. 91/2025/QH15 as effective 1 Jan 2026. [R10]

**The next decision should not be “hire an engineer to build an app.” It should be “choose one city and one community we can operate weekly, and commit to a four-to-six-week manual test.”**
