import Eyebrow from '@/components/ui/Eyebrow';
import DevNote from '@/components/ui/DevNote';
import { RETENTION_DAYS } from '@/lib/retention.mjs';
import { SERVICE_PROVIDERS, PRIVACY_UPDATED, CONTACT_EMAIL } from '@/lib/privacy-info.mjs';

export const metadata = {
  title: 'Privacy',
  description: 'What Empatherapy collects, why, who can see it, where it goes, how long we keep it, and how to ask us to see, change or delete it, wherever you live.',
};

export default function PrivacyPage() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <Eyebrow>Privacy</Eyebrow>
          <h1>Your privacy, in plain words</h1>
          <p className="lede">We collect as little as we can. For Seekers, that is nothing at all.</p>
          <p style={{ color: 'var(--muted)' }}>Last updated {PRIVACY_UPDATED}.</p>
        </div>
      </section>

      <section className="section">
        <div className="container container--narrow">
          <div className="stack" style={{ gap: '1.8rem' }}>
            <DevNote>Written 16 Nov 2026 to hold for people in Australia, the UK and EU, and elsewhere. A privacy professional should review it before launch for: the legal entity and address to name under &ldquo;Who we are&rdquo;; whether an EU or UK representative is needed; signed data processing agreements and transfer clauses with Supabase, Resend and Vercel; the 30-day promise; age limits; and breach notification. Providers and their locations live in lib/privacy-info.mjs, not in this page.</DevNote>

            <div className="stack">
              <h2>Who we are</h2>
              <p>Empatherapy is run by Cassidy Dugan from Australia, and is open to people in many countries. Questions, requests and complaints about privacy all go to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, and a person reads them.</p>
            </div>

            <div className="stack">
              <h2>If you are a Seeker</h2>
              <p>When you explore, browse Alchemists or use the discovery tool, what you type stays in your own browser. It is not sent to us, not saved, and not used to build a profile of you. We do not use advertising or analytics trackers, and the site sets no cookies for visitors.</p>
              <p>When you first arrive on our homepage, a short silent honey film plays, then fades into the page; Skip leaves it at once, and it does not play if your device asks for reduced motion or to save data. The Golden Pause is just a moment to breathe: a golden light that grows and settles with one breath, then our teacup. You see it after you send a booking request, or when you open Take a breath, and you can skip it at any time. It comes from our own site and records and remembers nothing about you or your breathing. If your device asks for reduced motion, you see the teacup without any movement.</p>
              <p><strong>Your shortlist.</strong> If you choose &ldquo;Save to my shortlist&rdquo; on an Alchemist&rsquo;s page, the site keeps a short list of those profile addresses in your own browser&rsquo;s storage on your device (up to twelve). It is never sent to us, there is no account, and nothing in it identifies you. Clear the site&rsquo;s data in your browser, or choose &ldquo;Clear my shortlist&rdquo;, and it is gone. It is only created when you press that button.</p>
              <p>One thing to know: the site&rsquo;s fonts are loaded from Google Fonts, so your browser contacts Google to fetch them, as it does on many websites. We plan to host the fonts ourselves.</p>
            </div>

            <div className="stack">
              <h2>If you apply to become an Alchemist</h2>
              <p><strong>What we collect.</strong> Only what the application form asks for: your name, email, introduction, story, practices, qualifications, experience, location, how you work, pricing and links. We also record the time you agreed to this notice.</p>
              <p><strong>Why.</strong> To review your application, to contact you about it, and, only if you are approved and agree, to build your public profile with you. Nothing is published without a person checking it with you first.</p>
              <p><strong>Who can see it.</strong> Only the small Empatherapy team who review applications, each with their own sign-in. We do not sell or share your details, and we do not use them for marketing.</p>
              <p><strong>Where it is kept.</strong> In a private database that the public cannot read, run for us by one of the service providers listed under &ldquo;Where your information goes&rdquo; below. Only our server can reach it, and it is protected by individual accounts and sign-in limits.</p>
              <p><strong>How long we keep it.</strong> Declined applications are deleted {RETENTION_DAYS.declined} days after they are declined. All other applications are deleted 12 months after we last touched them, unless you have asked us to keep them for longer.</p>
              <p><strong>Spam protection.</strong> To stop automated abuse we briefly keep a scrambled (hashed) version of the network address a form was sent from, so it cannot be read back. It is deleted within {RETENTION_DAYS.ratelimits} days.</p>
            </div>

            <div className="stack">
              <h2>If you send an enquiry to an Alchemist</h2>
              <p><strong>What we collect.</strong> Your name, your email and your message, and the time you agreed to this notice. Nothing else about your device or where you are.</p>
              <p><strong>Who sees it.</strong> The Alchemist you wrote to, who replies to you directly by email, and Empatherapy&rsquo;s small team, only to keep things safe and to understand how introductions go. If the Alchemist answers with the Accept or Decline link in our email, we email you their answer and any note they add; it is kept with your message and deleted with it. We do not sell it or use it for marketing.</p>
              <p><strong>Emails.</strong> We send the Alchemist your message, send you a confirmation, and let the Empatherapy team know that an Alchemist was reached (without your message). An email delivery service carries these, so your name, email address and message pass through it on the way, as described under &ldquo;Where your information goes&rdquo; below.</p>
              <p><strong>How long we keep it.</strong> Six months after we last touched it, then it is deleted. You can ask us to delete it sooner. Once the Alchemist has your message by email, what they do with it is between you and them.</p>
              <p><strong>Referral codes.</strong> If you type a referral code, we note which Alchemist&rsquo;s code it was and the agreed discount, so your Alchemist can apply it. The Alchemist who gave you the code is told only how many people have used it, never who.</p>
              <p><strong>If you are struggling.</strong> Empatherapy is not crisis care. In an emergency, call your local emergency number: 000 in Australia, 112 in the European Union, 999 in the UK, 911 in the United States and Canada. In Australia you can also call Lifeline on 13 11 14. Elsewhere, <a href="https://findahelpline.com" rel="noopener noreferrer">findahelpline.com</a> lists free helplines by country.</p>
            </div>

            <div className="stack" id="reviews">
              <h2>If you write a review</h2>
              <p><strong>What we collect.</strong> Your review, your name, how you chose to be named on the site (first name, initials or no name), and the time you agreed. No email address, and nothing about your device or where you are.</p>
              <p><strong>Who sees it.</strong> Your name is seen only by the Alchemist you reviewed and Empatherapy&rsquo;s small team, so they know the review is from someone they worked with. It is never shown on the site. Once the review has been read and shown, visitors see your words and the name you chose.</p>
              <p><strong>How long we keep it.</strong> A review that shows stays until you ask us to take it down, or the Alchemist leaves Empatherapy. A review that is not shown is deleted {RETENTION_DAYS.hidden_reviews} days after it was set aside. To have yours changed or taken down, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
            </div>

            <div className="stack" id="suggestions">
              <h2>If you suggest a practice</h2>
              <p>When you suggest a practice for the modality library, we keep only the practice&rsquo;s name and any note you add. We do not ask for your name or email, and we keep nothing about your device or where you are, so please leave personal details out of the note. Only Empatherapy&rsquo;s small team reads suggestions. Each is deleted once we have looked at it, and at the latest 12 months after it was sent.</p>
            </div>

            <div className="stack">
              <h2>If you write for the knowledge feed</h2>
              <p>Writing for the feed is entirely your choice. A post is published with your name and profile, and the team reads it first. Posts are shared under a Creative Commons Attribution licence, so anyone may copy and adapt them with credit to you. You can ask us to take a post down at any time. Copies others have already made under the licence are theirs to keep.</p>
            </div>

            <div className="stack">
              <h2>Photos</h2>
              <p>If you become an Alchemist, we publish photos of you only with your agreement, and you can ask us to remove or replace any of them at any time. A profile can show up to ten. We remove hidden details such as location and camera information from every photo before it is stored, so only the picture itself is kept.</p>
            </div>

            <div className="stack">
              <h2>Why we may use your information</h2>
              <p>For three reasons only. Because you asked us to do something, such as sending an enquiry or applying. Because you agreed, such as saving a shortlist, sharing a review or letting us publish your photos or writing. And to keep the site safe and working, such as spam protection. Where we rely on your agreement, you can take it back at any time.</p>
            </div>

            <div className="stack" id="where-it-goes">
              <h2>Where your information goes</h2>
              <p>A few trusted companies help us run Empatherapy. They handle information only on our behalf, to provide the service, and we do not let them use it for their own purposes. Because Empatherapy is open to people in many countries, your information may be stored or handled in a country other than the one you live in. Today, these are the companies and where they work:</p>
              <ul className="tick-list">
                {SERVICE_PROVIDERS.map((p) => (
                  <li key={p.name}><span><strong>{p.name}</strong>: {p.purpose}. Located in: {p.where}.</span></li>
                ))}
              </ul>
              <p>We choose providers that give written commitments to protect personal information, and where the law of your country asks for extra safeguards when information is sent abroad, we use them. We never sell information. If a company on this list changes, or one of them moves, we will update this list and the date at the top of this page.</p>
            </div>

            <div className="stack">
              <h2>Your rights, wherever you live</h2>
              <p>You can ask us at any time to show you what we hold about you, correct it, delete it, limit how we use it, or give you a copy you can take elsewhere. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will do it, usually within a few days and always within 30 days. Deleting is permanent. You do not need to give a reason.</p>
              <p>These rights are the same for everyone, whether you live in Australia (the Privacy Act 1988), the UK or the European Union (the GDPR), or anywhere else. If you are not happy with how we handled something, please tell us first so we can put it right. You can also complain to your privacy regulator: in Australia, the Office of the Australian Information Commissioner (oaic.gov.au); in the UK, the Information Commissioner&rsquo;s Office; in the EU, the data protection authority in your country.</p>
            </div>

            <div className="stack">
              <h2>If something changes</h2>
              <p>If we ever add something that collects more, such as accounts for Seekers, we will update this page first and ask you before collecting anything new.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
