import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requirePortal } from '@/lib/admin-auth.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { editorValues } from '@/lib/proposals.mjs';
import AlchemistEditor from '@/components/admin/AlchemistEditor';
import PhotoPreview from '@/components/admin/PhotoPreview';
import { saveOwnProfileAction } from '../../actions';

export const metadata = { title: 'Your profile' };

export default async function PortalProfile({ searchParams }) {
  const me = await requirePortal();
  const store = getStore();
  if (!store) notFound();
  const content = await loadContent(store);
  const profile = content.alchemists.find((a) => a.id === me.profile_id);
  if (!profile) notFound();
  const locked = profile.verification_status === 'founder' ? 'Founder' : null;

  return (
    <div className="stack" style={{ gap: '1.6rem' }}>
      <Link href="/admin/portal" className="link-arrow" style={{ justifySelf: 'start' }}>Your space</Link>
      <h1 style={{ fontSize: '2.2rem' }}>Your profile</h1>
      <p className="lede">Write in your own voice and keep it true. When you save, your changes go live on your public profile within a minute. Whether you are verified or published stays with the Empatherapy team.</p>
      {searchParams?.saved ? <p className="admin-flash" role="status">Saved and live. <Link href={`/alchemists/${profile.slug}`} target="_blank" className="link-arrow">See your public profile</Link></p> : null}
      {searchParams?.same ? <p className="admin-flash" role="status">Nothing was different, so nothing changed.</p> : null}
      {profile.pending ? <p className="demo-note" role="status">You sent changes for review earlier. They are shown in the editor below: saving now puts them live.</p> : null}

      <PhotoPreview alchemist={profile} manageHref="/admin/portal/photos" own />

      <AlchemistEditor action={saveOwnProfileAction} id={profile.id} initial={editorValues(profile)} locked={locked} modalityOptions={content.modalities} portal />
    </div>
  );
}
