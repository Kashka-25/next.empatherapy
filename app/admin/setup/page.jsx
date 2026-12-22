import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getStore } from '@/lib/store/index.mjs';
import { activeOwnerCount } from '@/lib/accounts.mjs';
import { setupPossible } from '@/lib/first-owner.mjs';
import { firstOwnerAction } from '../actions';

export const metadata = { title: 'Set up the first account' };
export const dynamic = 'force-dynamic';

const MESSAGES = {
  key: 'That key does not match. Copy the service-role key again from Supabase (Project Settings, API Keys).',
  confirm: 'The two passwords are different.',
  email: 'Please enter a valid email address.',
  name: 'Please enter your name.',
  password: 'Use a password of at least 12 characters.',
  wait: 'Too many tries. Please wait a few minutes.',
};

export default async function SetupPage({ searchParams }) {
  const store = getStore();
  if (!store || !setupPossible() || (await activeOwnerCount(store)) > 0) notFound();
  const error = MESSAGES[(await searchParams)?.e];
  return (
    <div className="admin-card admin-card--narrow">
      <h1 style={{ fontSize: '2rem' }}>Set up the first account</h1>
      <p>This makes the owner account for Empatherapy. It works once: after this page is used, it closes.</p>
      <form action={firstOwnerAction} className="stack" style={{ gap: '1.2rem' }}>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <div className="field">
          <label htmlFor="key">Supabase service-role key</label>
          <span className="hint" id="key-hint">The same key you put in the host's settings. It proves this site is yours. It is checked and not stored.</span>
          <input id="key" name="key" type="password" autoComplete="off" required maxLength={2000} aria-describedby="key-hint" />
        </div>
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" type="text" autoComplete="name" required maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="email">Your email</label>
          <input id="email" name="email" type="email" autoComplete="username" required maxLength={200} />
        </div>
        <div className="field">
          <label htmlFor="password">Choose a password</label>
          <span className="hint" id="pw-hint">At least 12 characters.</span>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={200} aria-describedby="pw-hint" />
        </div>
        <div className="field">
          <label htmlFor="confirm">Type the password again</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={200} />
        </div>
        <button type="submit" className="btn btn--honey">Create my account</button>
      </form>
      <p><Link href="/admin/login">Back to sign in</Link></p>
    </div>
  );
}
