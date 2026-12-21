# MeetUGo operations & economics

**Version:** 20 Dec 2026 | **Use:** experiment design and business-model hypotheses, not a financial forecast.
Answer two questions first: can this product consistently help people attend together in one place, and who will pay for which outcome?

## 1. Operating principles

- **Start with one dense community, not a broad market.** Location, interest, timing, and a host all matter; a cold start is an operating problem, not something solved simply by adding a recommendation algorithm.
- **Supply must not depend only on the platform being the organizer.** Let ordinary members start micro-plans; track the share of plans not started by staff/professional organizers.
- **Run the service before automating it.** Use forms, share links, and existing group chats for the concierge test. Automate only manual work that repeats.
- **Safety and trust are operating costs, not features to bolt on later.** Event locations, hosts, guest lists, and users’ schedules need explicit visibility rules.

## 2. Selecting the first pilot

Score each candidate “city × community” from 1–5:

1. Can the team reach at least three trusted seed hosts?
2. Does the community already have recurring, low-friction activities rather than only large one-off events?
3. Which tools are used for recruiting, timing, reminders, and payments? Is their pain real?
4. Can a first-timer attend safely, conveniently, and affordably? Are transport and meeting details clear?
5. Is there a venue/community/employer partner willing to support a pilot?
6. Can an operator spend time each week on review, host relationships, and incidents?

Choose the highest-scoring place with real people—not the city with the largest population or most listings. Shanghai is a historical clue in the old deck, not current proof. If Vietnam/Ho Chi Minh City is considered, still conduct local user research and a privacy-law review; do not infer product-market fit from the team’s location.

## 3. A 4–6 week manual operating playbook

### Minimum team

- **One product/operations lead:** owns weekly supply and metrics; handles escalations.
- **Two or three community hosts:** each owns one small community, its norms, and newcomer welcome.
- **Event host/partner:** every plan has a named contact, meeting point, cancellation path, and basic contingency plan.
- **Optional venue partner:** offers a regular time, group booking/discount, or promotion. Do not exchange member lists without permission.

### Weekly cadence

1. **Early week:** collect “what/when would you like to do?” signals and external event links; publish 2–3 repeatable plans, with at least one started by an ordinary member.
2. **Before publishing:** check content, venue, timezone, price, eligibility, capacity, cancellation terms, and host; manually review where needed.
3. **48–24 hours before:** remind confirmed members; update the waitlist and weather/venue changes; message only the allowed community/plan members.
4. **Event day:** hosts record attendance and cancellations. Never assume GPS is on or expose a private schedule on a public page.
5. **Within 24 hours after:** ask whether members want to meet again, whether they consent to connect with others, and record experience, safety concerns, and the next plan.
6. **Weekly review:** inspect the “formed → attended → returned” funnel and human hours per plan; do not substitute page views for outcomes.

### Suggested minimum supply

Example pilot: 2–3 communities, 4–6 small plans in total each week, roughly 4–12 people per plan, using public/partner venues. These are convenient starting assumptions for observation, not proven optimal capacities. Offer low-cost, daytime/non-alcoholic, and different-effort options.

## 4. Trust and safety operations

- Keep personal calendars private by default. Each plan explicitly selects who can see it: self, invitees, community members, or a public page.
- Separate “looking for company” from “going.” Show attendee lists only with consent or after joining an access-controlled community. A private save must not become a public attendance record.
- Reduce risk with public, verifiable meeting points; a named host; clear cancellation/refund rules; and no exact home address or live location for first meetings.
- Establish report, block, event-cancel, waitlist, harassment escalation, and emergency-contact procedures. Name the on-call owner, response target, and minimum incident records to retain.
- Set a clear adult/age policy and code of conduct. If serving minors, add guardian consent and child-safeguarding design; the first version should not include minors.
- Do not sell attendance lists or social graphs. Clearly label sponsors; do not target ads using precise schedules or sensitive interests.
- If operating in Vietnam, the government legal portal records Personal Data Protection Law No. 91/2025/QH15 as effective 1 Jan 2026. Before launch, obtain local professional review of personal-data processing, cross-border cloud use, consent, rights requests, and incident duties. [R10] This document is not legal advice.

## 5. Metrics: from a click to actually going together

### North-star metric

**Completed shared plans per active community per week.** “Completed” means at least two distinct members explicitly committed and attendance was lightly confirmed. A save, page view, or RSVP click alone is not success.

### Funnel and guardrails

| Metric | Definition | Question it answers |
|---|---|---|
| Member-started plan share | Weekly plans started by ordinary members ÷ all plans | Is supply still dominated by professional organizers? |
| Shared-intent rate | Unique viewers selecting “looking for company/going” | Is social intent explicit? |
| Formation rate | Plans with ≥2 confirmed members in 48 hours ÷ published plans | Is local density sufficient? |
| Attendance rate | Confirmed members who attend ÷ confirmed members | Can RSVPs be trusted? |
| 30-day repeat rate | First-time attendees returning within 30 days | Does one outing become a community? |
| Host concentration | Attendance attributable to top 1–2 hosts | Does the group stop when one host rests? |
| Manual cost per plan | Host/support hours and cash cost per completed plan | Is there a path to scale? |
| Safety guardrails | Reports, harassment, refunds, cancellations, unresolved cases, privacy opt-outs | Is growth trading away trust? |
| Payment signal | Paid pilot, written commitment, conversion, and renewal | Who pays for what outcome? |

**Note:** “reduced loneliness” is not an MVP north star or a health claim. Measure observable attendance, repeat behavior, and community participation first.

## 6. Business-model comparison

| Model | Payer & revenue formula | Advantage | Main risk / what must be proven | Priority |
|---|---|---|---|---|
| Community-tool subscription | Active paid communities × monthly fee | Predictable revenue with a clear payer; Meetup and Heylo demonstrate paid community/host tooling. [R8][R9] | Can recreate organizer-side bias. Prove the tool improves member repeat attendance or reduces operating time. | Test after demand validation |
| Venue/brand partnership | Delivered partner activations × contract/event fee | Can subsidize free participation and local operations; can be tested in one city. | Must prove attendance/audience value; too much sponsorship erodes trust. Label it; do not sell personal data. | Test during concierge |
| Ticketing take rate | Completed paid seats × net ticket price × take rate | Directly linked to value if the platform truly enables the transaction. | Payments, refunds, fraud, support, tax, and integrations; fixed fees bite on low ticket prices. Eventbrite’s published prices apply only to certain countries/currencies. [R7] | Later, only if processing payment |
| Affiliate/referral | Attributed completed bookings × partner commission | No need to rebuild ticketing or hold money first. | Requires official tracking/contract; conversion and attribution may be low; inventory/refunds remain outside control. | Validate partner feasibility first |
| Curated/hosted experiences | Seats sold × per-seat margin − venue/host/refund/support costs | Fast way to test whether attendees will really pay and observe service quality. | High labor, quality, and safety responsibility; manual operations may erase margin. | Small paid pilots are useful |
| Consumer subscription | Paid members × monthly fee | Recurring revenue. | Users may not pay for free-event discovery, public schedules, or basic RSVP; do not paywall core shared-intent utility first. | Low priority |
| Ads/data resale | Impression/data revenue | Looks simple in the short term. | Trust damage, volume requirement, and privacy risk; not recommended. | Do not do |
| Tokens/points economy | Token, points, or discounts | Referral discounts can be designed. | Obscures real revenue and adds compliance/accounting/fraud costs. The old deck’s token was a proposal, not validated demand. | Do not do in v1 |

### Recommended revenue sequence

1. **Pilot:** keep attendee access free; use one or two genuinely paid curated experiences or venue partnerships to test willingness to pay. Label revenue that depends on a friend’s favor rather than a repeatable transaction.
2. **After repeat usage:** test whether community hosts pay for recurring calendars, member reminders, attendance metrics, portable member data, and co-host controls; keep basic participation and finding companions free.
3. **After transaction control:** test a ticket/booking service fee or affiliate model. Include payment, refund, support, and local-law costs; do not assume the old 20% take rate.
4. **After community density:** sell clearly labeled venue/brand partnerships. Sponsored placement must not crowd out non-paying small groups or use private personal schedules for targeting.

This sequence makes community subscriptions and venue partnerships testable options, not presumed answers. Measure whether free attendees return and whether host tools measurably reduce operating cost.

## 7. Unit-economics worksheet

Do not start with a market-size figure or take rate as the answer. Fill in actual figures monthly or per completed plan:

```text
Paid-ticket GMV               = paid seats × average ticket price
Net ticket revenue             = GMV × platform take rate + fixed fee
                               − processing − refunds/chargebacks − ticket support
Community MRR                  = paid communities × monthly price per community
Partner contribution          = partner revenue − activation/venue subsidy/labor costs
Contribution per shared plan  = net ticket + allocated community revenue + allocated partner revenue
                               − variable hosting, support, processing, refund, and safety costs
Break-even completed plans    = monthly fixed cost ÷ contribution per completed plan
```

Also track: acquisition cost per person who actually attends; host hours per community per week; 30/90-day community retention; churn of paid groups; cancellation/refund rate; revenue share by stream. If the platform does not process the transaction, do not count the external ticket price as MeetUGo revenue. If unpaid volunteer hours are omitted, do not claim positive gross margin.

## 8. Minimum operating decision gates

At the end of the manual test, answer:

- Can a community start plans without the team individually messaging people to fill seats?
- How many people move from interest to attendance? Do they return within 30 days?
- Which activity format produces observable shared-intent value without expensive hosting?
- If attendees are free, do hosts, venues, or brands still have a concrete reason to pay?
- If there are ten communities, how do safety, support, and moderation costs grow?

If the last two questions have no credible answer, do not expand cities, buy ads, or build payments yet. For suggested go/no-go gates, see [Product strategy](strategy.en.md#5-how-to-learn-whether-this-deserves-development).
