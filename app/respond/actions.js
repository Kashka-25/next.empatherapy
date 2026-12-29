'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { sendMail } from '@/lib/mailer.mjs';
import { recordResponse, clientResponseEmail, alchemistCopyEmail, teamResponseEmail } from '@/lib/enquiry-response.mjs';

const text = (fd, k) => String(fd.get(k) ?? '');

/** The Alchemist's answer from the link in their email. The link's token is the only key; it works once. */
export async function respondToEnquiryAction(formData) {
  const id = text(formData, 'id');
  const token = text(formData, 't');
  const back = (q) => redirect(`/respond/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}&${q}`);
  const store = getStore();
  if (!store) back('e=closed');
  const r = await recordResponse(store, id, { token, choice: text(formData, 'choice'), message: text(formData, 'message') });
  if (!r.ok) back(`e=${r.reason}`);

  // Stored. Now tell people; a mail problem never undoes the answer.
  const enquiry = r.record;
  try {
    const alchemist = (await loadContent(store)).alchemists.find((a) => a.id === enquiry.alchemist_id) ?? { name: enquiry.alchemist_name ?? 'The Alchemist' };
    const client = (await sendMail(clientResponseEmail(enquiry, alchemist), process.env)).ok;
    const copy = alchemist.enquiry_email ? (await sendMail(alchemistCopyEmail(enquiry, alchemist), process.env)).ok : false;
    const team = process.env.ADMIN_NOTIFY_EMAIL ? (await sendMail(teamResponseEmail(enquiry, alchemist), process.env)).ok : false;
    await store.put('enquiries', { ...enquiry, response: { ...enquiry.response, notified: { client, alchemist: copy, team } } });
  } catch (e) {
    console.error('Enquiry response notification failed:', e.message);
  }
  revalidatePath('/admin', 'layout');
  back('done=1');
}
