# Empatherapy: progress and decisions

The source of truth for what has been built, what has been decided, and what is still open.
Update it at the end of every working session. Last updated: 21 Dec 2026 (travelling Alchemists).

## The product in one paragraph
Empatherapy is a discovery and connection ecosystem. **Seekers** (people looking for understanding, support,
growth or a new perspective) meet **Alchemists** (people who have turned their own experience into something to share)
through a curated directory, an educational modality library, a gentle discovery tool, and IntoTheLighthouse, a
separate peer-support concept. The founder's own practice, **The Homecoming Sessions**, is one Alchemist profile among many.
Tagline: **Discover new pathways to yourself.** Feeling: a cup of lemon and honey tea on a cold afternoon.

## Status by phase

| Phase | State |
|---|---|
| 1. Audit and architecture | Done. See `docs/ARCHITECTURE.md` |
| 2. Design system and foundation | Done: tokens, type, nav, footer, botanical artwork |
| 3. Home, directory, profiles, modalities | Done with fictional example data |
| 4. Discovery engine | Done: transparent rules, 26 passing tests |
| 5. IntoTheLighthouse, personal offering, apply | Done as landing page and preview form. No live peer support. |
| 6a. Admin foundation | Done: storage layer, sign-in, route protection, applications review, weekly features. See `docs/ADMIN.md` |
| 6b. Admin content editing | Done: edit and create Alchemist profiles and modality pages, with publish rules and reset to original |
| 6c. Production readiness | Built, **not yet connected to a real database:** Supabase driver and schema, individual admin accounts with roles, shared rate limiting, privacy notice and retention rule. **Photo uploads built (6d).** |
| 6e. Applications to profiles | Done: "Create draft profile" from an approved application, with verified-means-checked publish rules |
| 7e. Referral credits | Done: referrers earn 1 credit per booked first session via their code, with anti-gaming rules, a ledger for them and the team, and an illustration of Empatherapy's share. **Spending is built (7f).** |
| 7f. Spending credits | Done: decided that the accepting Alchemist covers the discount. Alchemists opt in (value per credit, most per session), referrers ask to spend, credits are held until the Alchemist marks the session used, 12-month expiry, team can void. **Seekers earning or giving credits, and any payment, are not built.** |
| 7g. Launch checklist | Done: owners see `/admin/launch`, with automatic checks of the real setup and a list of items only a person can check, ticked off by an owner. Read-only for the site itself. |
| 7h. Seeker shortlist | Done: on any Alchemist's page a Seeker can "Save to my shortlist" (up to 12) and see them at `/shortlist`. Kept ONLY in the browser's own storage (`lib/shortlist.mjs`): no account, nothing sent to us, no cookies; explained in `/privacy`. The page is `noindex` and not in the sitemap. |
| 7d. Summary and referral circles | Done: "What Empatherapy brought you" for each Alchemist, and unique referral codes with discount agreements between Alchemists. Referrer incentive (beyond their clients getting a perk) is for Cassidy to decide. |
| 7c. Knowledge feed | Done: Alchemists (or the team) write openly licensed articles, reviewed before they appear, with an open Atom feed. **Licence (CC BY 4.0) to confirm.** |
| 7b. Alchemist portal | Done: logins for Alchemists, their own profile edits as proposals the team approves, photos that wait for review, their own enquiries and outcomes. The knowledge feed is the next row. |
| 7a. Enquiries and business model | Done: Seeker enquiries with founder and Alchemist notified, outcome tracking, illustration rate, research and a staged recommendation in `docs/BUSINESS-MODEL.md`. **Business model undecided.** |
| 6h. Launch hygiene | Done: security headers, noindex until launch, robots and sitemap, share image, friendly error pages |
| 6g. Two-step sign-in | Done: optional authenticator-app codes and recovery codes, owner reset |
| 6f. Activity log | Done: owners can see who changed what and when, with 12-month retention |
| 7i. Travelling Alchemists | Done: an optional "Where I'll be" list on a profile (place, dates, note). Ended stops disappear by themselves; cards and the profile say "Now in …"; the directory's location search finds upcoming places; editable in the admin and the Alchemist's own space. Enquiries can say where the Seeker is and whether they'd meet online or in person. While site enquiries are closed, "Open it in my email" opens the Seeker's own email with their message ready to send to the Alchemist's enquiry address. Cassidy's travel (Goa now, Australia from January 2027) is marked to confirm. **Sliding scale** (Cassidy, 21 Dec 2026): a profile can offer one (tick in the admin, with a note in their own words); cards say "sliding scale", the profile explains it, and discovery never calls a sliding-scale Alchemist over budget. Discovery's in-person check also counts travel stops. |
| 7j. Simpler site (21 Dec 2026) | Done: homepage is philosophy, why choose Empatherapy, book a session, IntoTheLighthouse, join the movement. New `/book` page (choose a session; the request names it). Navigation cut to Why Empatherapy, IntoTheLighthouse, Practitioners, About and a Book button. Examples hidden by default. IntoTheLighthouse page rewritten as the 15-minute by-donation session. Crisis lines worldwide, not Australia-only, in the footer, form and lighthouse page. |
| 7k. Opening film (21 Dec 2026) | Done: the honey film opens the site, full screen on a fresh visit to the homepage, silent, with Skip (and Escape), then fades into the page; the hero breath starts after it. Not shown for reduced motion, Save-Data, a link to part of the page, or without JavaScript. Run by an inline script (`lib/opening.mjs`). Not yet checked in a real browser. |
| 7l. Usable booking (22 Dec 2026) | Done: while storage is off, booking is one press ("Write it in my email") that opens the Seeker's own email with the request written out to the practitioner; no consent box or referral code (nothing is kept); "Copy my message" for anyone without an email app. Crisis lines worldwide on every Seeker page and in the emails (lib/crisis.mjs). Checked by script: all 29 pages load, no broken links, booking produces the right email. |
| 7m. Prices, contact, framework (22 Dec 2026) | Done: Cassidy's longer sessions on her sliding scale (the unconfirmed $110 / $220 removed), her words first (money should never stop someone from receiving love and release); email and WhatsApp links on her profile and the booking page. Next.js 15.5.31 and React 19 (from 14.2.3), closing the known Next.js advisories; the one npm audit still lists is PostCSS inside Next, used only to build the site's own CSS. |
| 7n. Easy profile editing (22 Dec 2026) | Done: in the profile editor (team and Alchemist portal), sessions and travel are rows with add and remove; each session is a price, the sliding scale or by donation; the sliding scale is a switch with the default wording or the Alchemist's own; "Sessions from" is worked out when left empty. Same checked text underneath, so saving and review are unchanged. Needs storage switched on before Alchemists can sign in. |
| 7o. Simpler first sign-in (22 Dec 2026) | Done: the Supabase project "Empatherapy" (Singapore) has the schema, checked. Three host settings are enough: the sign-in secret is made from the service-role key, and `/admin/setup` creates the first owner once, proved by that key. Booking stays by the Seeker's own email until real email is connected. Waiting on Cassidy to add the three settings. |
| 7p. Build and pages no longer depend on reaching the database (22 Dec 2026) | Done: when storage can't be read during a build, pages are built from the built-in content and refresh from the database on the next visit; the store no longer marks public pages as never-static, which made profile and practice pages fail when rebuilt on a visit; `/api/storage-check` says only whether the site reaches its database (ok, or the error code), never any data or key. |
| 7q. Simpler admin, Alchemists publish their own edits (22 Dec 2026) | Done: the admin menu shows Overview, Alchemists, Enquiries, Applications and Accounts, with the rest under More; the overview drops old notes and links to your own profile; an Alchemist's profile and photo changes go live on saving (still checked, verification and publishing stay the team's, every save logged and listed on the overview); password boxes styled like the others. Writing still goes through review. |
| 7r. Delete an Alchemist (23 Dec 2026) | Done: each Alchemist in the admin list and on their edit page has a Delete button that opens to a confirm tick. It removes the profile for good with its photos, writing, referral and credit records and any login for it; enquiries are kept. Built-in profiles (the fictional examples) leave a small marker in storage so they never come back. The founder profile cannot be deleted. |
| 7s. Faster page changes (23 Dec 2026) | Done: the site's server runs in Singapore (vercel.json regions sin1), next to the Supabase database and closer to Goa, instead of Vercel's default in the United States, so each admin page no longer waits on several trips across the Pacific. Admin pages show "Loading…" straight away while they load. |
| 7t. Open tabs pick up updates (23 Dec 2026) | Done: new visits always load the latest build (no service worker, pages revalidate). For a tab left open on a laptop or phone, a small watcher asks /api/version every ten minutes and when the tab comes back into view; once a newer build is live it reloads at the next change of page, or on return to the tab, never while someone has typed into a form. |
| 7u. Reviews (27 Dec 2026) | Done: every real Alchemist's profile shows its reviews and a "Write a review" button, open to anyone (Cassidy: "the ability to leave a review for an alchemist should be universal and to see their reviews should be universal too"). Each Alchemist also has a review link to send past clients, with a ready message, Copy and Open in WhatsApp (`/admin/portal/reviews`, the team at `/admin/reviews`). The form (`/alchemists/[slug]/review`) asks for the words, a private name and how the name shows (first name, initials or none), with two ticks (past client, agree to show). Each review waits until someone chooses Show; hiding needs a listed reason; words are never edited; health-result and hard-time words are flagged. Words only, no stars. Spam: rate limit, spam trap, at most 50 waiting per Alchemist. Hidden reviews deleted after 90 days. Stored in the existing records table (collection `reviews`): no database change. AHPRA: check before a registered practitioner joins. `lib/reviews.mjs`, `lib/review-rules.mjs`. |
| 6d. Alchemist photos | Done: up to 10 photos per profile (5 until 22 Dec 2026) with a "Meet them" carousel, profile picture, alt text and consent tick, metadata stripped, private storage |

## What works today
- `/` warm homepage: The Golden Pause first. It opens with one breath in the breathing space (Prepare, Breathe in, Hold, Breathe out); Breathe out first shows on its own for about two and a half seconds, then through the rest of the breath out the space slowly cross-fades into the drizzling honey (the film starts unseen beneath it just before, its honey lands half way through the breath out, and the space is gone as the breath out ends). The homepage film shows no breathing words of its own (they stay on the calm still). The 13-second honey film (in which honey writes the name and feeds the teacup; Pause, Skip, sound only on request, a calm still for reduced motion, Save-Data or no JavaScript; nothing stored or measured; `components/golden-pause`, made in `film/golden-pause`). When the film is not running, "Breathe with us" opens a gentle breathing space in the same frame (Cassidy's design: a golden orb through Prepare, Breathe in, Hold and Breathe out, three easy rounds, Finish or Escape at any time). Then the welcome, discovery invitation, this week's modalities, featured Alchemists, IntoTheLighthouse, philosophy, apply.
- `/alchemists` and `/alchemists/[slug]`: search, filters (practice, format, location, price), full profiles.
- `/modalities` and `/modalities/[slug]`: 10 educational pages with labelled evidence.
- `/discover`: four gentle steps, explained results, crisis signposting. Everything stays in the browser.
- `/lighthouse`: its own evening identity, honest "not open yet" status, safeguards, signposting.
- `/become-an-alchemist`: validated application form. With storage switched on it saves applications for review; with it off (the default) it stays a harmless preview.
- `/admin` (off by default): sign-in, applications review (notes, status, permanent delete), weekly feature scheduling, and editing of Alchemist profiles and modality pages. Not linked from the public site and kept out of search engines.
- `/about`: philosophy, how we work, safety and privacy.
- Old routes redirect: `/therapists*` to `/alchemists*`; `/fund`, `/contact` to `/about`; `/subscribe` to `/`.

## Demonstration content
Six **fictional** Alchemists (Mira Okafor, Tomas Reyes, Saoirse Lind, Arjun Mehra, Wren Castellano, Priya Nair), labelled "Example profile"
on every card and page. Their qualifications, stories and prices are invented. Ten modalities and three weekly features are sample editorial content.
All of it lives in `data/*.mjs`. Replace it with real, verified content before any public launch.

## Decisions made (and why)
- **Framework and stack unchanged.** Next.js 14 App Router, plain JSX, no new services. Data lives in `.mjs` files so the matching engine and its tests run with plain `node --test`.
- **Matching is rules, not AI.** Keyword and synonym themes, four weighted dimensions, depth over breadth, transparent reasons. An AI interpretation step can later feed theme weights without touching the directory (see `lib/matching/index.mjs` header).
- **Training basis is first-class.** Each practice on a profile is `formal`, `study`, `experience`, `interest` or `confirm`. Modalities that need professional training only match Alchemists with formal training. An `interest` is never an offering.
- **Seeker privacy by design.** Discovery runs in the browser and stores nothing (checked by an automated test). Sharing with an Alchemist will need explicit consent.
- **Crisis language shows support first** and suggests nothing (Lifeline 13 11 14, 000).
- **Retired for now:** the old Community Healing Fund (10% of each session, "no questions asked") and Subscribe pages made commitments tied to Cassidy's personal practice. They are not in the new site. Git history has them. See open questions.
- **Admin is off unless configured.** No default password. Needs `ADMIN_PASSWORD_HASH` and a 32+ character `ADMIN_SESSION_SECRET`. Sessions are signed, expire after 8 hours and are re-checked by every action. Storage is off unless `EMPATHERAPY_STORE=file`, and the file driver is for local work only.
- **Storage is an interface** (`lib/store`), so a Supabase driver can replace the file driver without touching pages.
- **Edits layer over the built-in content** one record at a time (`lib/content-store.mjs`); reset brings the original back. A profile is public only when published *and* verified, and publishing needs a complete profile.
- **Approving an application never publishes anything.** A person creates the profile after checking training and registration.
- **Removed:** `/api/therapists` and `/api/bookings`. The bookings route only logged requests and replied "received", which was misleading. Bookings will be rebuilt properly with the data layer.
- **Visual signature:** honey drip dividers, a hand-drawn sprig, a lemon slice, handwritten margin notes, soft sunlit window light. IntoTheLighthouse gets a calm evening palette with a lantern glow.

## Open questions for Cassidy
00. **Decided 13 Nov 2026:** enquiries are kept six months after last touched. **Direction:** commission long term, or a monthly, quarterly and yearly subscription framed as a break-even (see `docs/BUSINESS-MODEL.md`). **Start free while setting up.** Still open: the actual prices, when to start charging, and the legal and tax advice listed there.
0. **Privacy and retention.** Retention rule **confirmed by Cassidy, 14 Nov 2026**. Still open: the database provider and region on `/privacy`, and a privacy professional reading it. The rule: declined applications deleted after 90 days; all others 12 months after last touched; spam-protection counters after 2 days. It is written on `/privacy` and enforced from `/admin/retention` (an owner clicks; nothing is automatic). Still to do: name the database provider and region, and have a privacy professional read `/privacy`. The site's fonts load from Google Fonts, so visitors' browsers contact Google; the notice says so and we can self-host the fonts if you prefer.
1. **Answered 21 Dec 2026:** Cassidy gave her qualifications (dual holistic counselling and complementary therapies, psychedelic-assisted therapy certificate, shadow work certificate, Mental Health First Aid, 500-hour multi-style yoga teacher training), approach and philosophy; the profile now uses her words. Psychedelic integration is a formal offering, worded as integration support only. Still to confirm: AHHCA registration, somatic, nature-based and expressive practices. Earlier note: **Founding profile accuracy.** Please check `data/alchemists.mjs` (search `confirm: true`): AHHCA and CPAT credentials and the prices were carried over from the old profile; which of your practices are formal training versus study or lived experience? Also write your own "what brought me here" story.
2. **Mind Medicine Australia** was in the old profile and is **left out** on purpose, because it could imply psychedelic competence. Add it back only with exact wording you are comfortable with.
3. **Healing Fund.** Keep the 10% commitment for all Alchemists, only for your own sessions, or retire it?
4. **Real photographs.** Uploads now work (up to 5 per profile), but no real photos have been added. Which Alchemists do you want to start with, and who will take or collect them?
5. **Typefaces:** Fraunces (headings), Nunito Sans (body), Caveat (handwritten notes). Happy to change.
6. **IntoTheLighthouse repo.** Should the page here link to its own repo or site when ready?
7. **The Golden Pause.** Please approve by ear the soundscape (it plays only when a visitor turns the sound on), and approve the teacup symbol in the film, which is a redraw of your image (`film/golden-pause/source/symbol.svg`). In the breathing space, the golden orb is likewise a redraw of your design (`film/golden-pause/breathe_orb.py`), and its Hold step (2 seconds, "For a moment…") comes from your design although your first brief asked for no breath holds: please confirm you want it. It is still to be tried on real phones (iPhone and Android) and in Safari and Firefox.

## Not built yet (and why)
- **A live database.** The Supabase driver and schema exist and are tested against a fake of the Supabase API, but no Supabase project has been created or connected yet (that needs Cassidy). See `docs/ADMIN.md`, "Going live".
- Re-cropping an uploaded photo itself (the focal point, below, only chooses which part of it shows in the portrait frame).
- **Enquiries, bookings, favourites, Seeker accounts.**
- **Images.** No photographs yet.

## How to run and test
```bash
npm install
npm run dev     # http://localhost:3000
npm test        # 249 tests: Seeker shortlist, launch checklist, spending credits, referral credits, referral circles and the summary, knowledge feed, Alchemist portal, enquiries and mail, launch settings, two-step sign-in (RFC 6238 vectors), activity log, application to draft profile, photos (checks, metadata stripping, storage, list rules), matching, content, directory, validation, storage (file, memory, Supabase), sessions, passwords, rate limits, accounts and roles, retention, applications, features
npm run build   # also runs lint
```
