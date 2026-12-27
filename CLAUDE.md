# next.empatherapy

**Empatherapy** is becoming a discovery and connection ecosystem: **Seekers** meet **Alchemists** through a curated
directory, an educational modality library, a gentle discovery tool, and IntoTheLighthouse (peer support).
Tagline: *Discover new pathways to yourself.* Founder: Cassidy Dugan (GitHub Kashka-25), whose own practice
(**The Homecoming Sessions**) is one Alchemist profile among many.

- Repo: Kashka-25/next.empatherapy · Local: `C:\Users\cassi\Projects\Empatherapy\next.empatherapy`
- Preview: https://next-empatherapy.vercel.app (Vercel)
- Run: `npm install`, `npm run dev` (http://localhost:3000), `npm test`, `npm run build`
- Stack: Next.js 14.2.3 (App Router), React 18, plain JSX (`jsconfig.json`: `@/` alias). Data and the matching engine
  are `.mjs` so tests run with `node --test`. Styling: `styles/variables.css` tokens + `app/globals.css` classes.
- **Read first:** `docs/PROGRESS.md` (what exists, decisions, open questions) and `docs/ARCHITECTURE.md`.

## Decisions (Cassidy)
- 27 Dec 2026: reviews ("let's get reviews up and running so i can ask for some past clients to leave me reviews"). Then: "the ability to leave a review for an alchemist should be universal and to see their reviews should be universal too". Open on every real profile, invite link to send, read before showing, never edited, words only. See docs/PROGRESS.md 7u.
- 21 Dec 2026: simplify the site. The homepage leads with the philosophy and why Empatherapy is worth choosing, then booking a session (`/book`), then IntoTheLighthouse. Fictional example Alchemists are hidden by default (only `EMPATHERAPY_EXAMPLES=on` shows them). IntoTheLighthouse is now the 15-minute, by-donation session ("pay what you feel the time was worth"), offered by Cassidy first; other practitioners may join the movement later. Still never crisis care. Prices follow a sliding scale.
- 8 Nov 2026: this repo leads Empatherapy. The live static site (Kashka-25/empatherapy, empatherapy.co) stays as is until this is ready. Not for the public eye yet. Creative Universe shows a clearly labelled "vision in progress".
- 13 Nov 2026: enquiry retention confirmed at six months after last touched. Business model direction: commission long term, or monthly/quarterly/yearly subscriptions framed as a break-even for Alchemists. Start free (founding Alchemists pay nothing) while setting up. Not built; no charging yet.
- 13 Nov 2026 (proposed, to confirm): Alchemists can log in to their own space (profile edits and new photos are reviewed before going public), receive enquiries, and write for a free knowledge feed under CC BY 4.0. Business model undecided: see `docs/BUSINESS-MODEL.md`. Reviews must wait for an AHPRA testimonial check.
- 13 Nov 2026: referral credits are spent with Alchemists who opt in to accept them, and **the accepting Alchemist gives the discount** (Empatherapy holds no money). Defaults $10 a credit, up to 2 per session, expiry 12 months, held until the Alchemist marks the session used. Seekers earning or gifting credits (prepaid, money held by Empatherapy) is an idea, not built: needs payments, Seeker accounts and legal advice first.
- 15 Nov 2026: Alchemist photos: up to 5 per profile, first is the profile picture, rest form a "Meet them" carousel. Every photo needs alt text and the person's agreement; metadata is stripped; fictional examples never get photos.
- 14 Nov 2026: application retention confirmed: declined 90 days, all others 12 months after last touched, rate-limit counters 2 days (`lib/retention.mjs`, `/privacy`).
- 11 Nov 2026: new product vision (Seekers, Alchemists, discovery, lemon-and-honey identity). The personal brand must not dominate the platform.

## Rules that matter here
- **Never present fictional content as real.** The six example Alchemists are fictional and labelled "Example profile". Keep them labelled. Never invent credentials, prices or availability for real people. The real founding profile only uses what Cassidy has said or the files hold. Unconfirmed items carry `confirm: true`.
- **Keep kinds of experience separate:** `formal`, `study`, `experience`, `interest`, `confirm`. An `interest` is never an offering. Modalities with `requires_formal_training` only match formally trained Alchemists. Never imply personal psychedelic experience is clinical competence.
- **Seeker privacy:** discovery stays in the browser and stores nothing. Don't add logging, analytics or storage of what Seekers write without explicit consent design.
 The Seeker shortlist (`/shortlist`) is the one thing a Seeker can save, and it lives only in their browser's localStorage as profile addresses: never send it to the server.
- **Privacy notice facts live in `lib/privacy-info.mjs`:** which companies handle information and where. The notice is written to hold for Australia, the UK and EU, and elsewhere, so never hard-code a provider or country in `app/privacy/page.jsx`; change the data file and the date. Crisis signposting must not be Australia-only on any page that is shown worldwide.
- **Never market IntoTheLighthouse or Empatherapy as crisis care.** Keep the signposting (000, Lifeline 13 11 14).
- **No unsupported medical claims.** Keep evidence parts labelled (`traditional`, `practitioner`, `research`, `established`).
- Matching stays rules-based and explainable. If AI is added, server-side only, never required for basic discovery, keys never in frontend code.
- Voice: warm, plain, unhurried. Honey and lemon used with restraint over parchment and botanical greens.
- Branch + PR for every change; never push to `main`; never merge PRs.

## Concepts and relations
- **IntoTheLighthouse (I.T.L)**, formerly HOPEIUM: its own project/repo (Kashka-25/IntoTheLighthouse), integrated here as a landing page and pathway only. Old branch `feature/hopeium-gentle-landing` predates the rename and is untouched.
- **YOU**: a separate platform. `OneDrive\Desktop\Empatherapy\Natural unfolding from Empatherapy to YOU.txt` and the layouts in that folder are earlier vision notes.
