import { storeEnabled } from './store/index.mjs';
import { mailMode } from './mailer.mjs';

/**
 * Whether Seekers reach an Alchemist by opening their own email (one press, nothing stored), rather than through
 * the site's form. Stays on until both storage AND real email are connected, so turning on sign-ins alone never
 * leaves a message sitting unseen in the admin while the Seeker hears nothing.
 */
export const enquiriesByEmail = (env = process.env) => !storeEnabled(env) || !['resend'].includes(mailMode(env));
