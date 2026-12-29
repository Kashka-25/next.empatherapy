import Link from 'next/link';
import { adminPhotoSrc, photosOf, isApproved, focusStyle, DEFAULT_FOCUS, MAX_PHOTOS } from '@/lib/photos.mjs';

/**
 * A look at the photos on a profile, shown above the profile editor so the person editing sees the pictures that go
 * with their words. The first is the profile picture. Changing photos happens in the photo manager (manageHref).
 */
export default function PhotoPreview({ alchemist, manageHref, own = false }) {
  if (!alchemist || alchemist.demo) return null;
  const photos = photosOf(alchemist);
  return (
    <section className="admin-card stack" style={{ gap: '1rem' }} aria-labelledby="photo-preview-h">
      <div className="row" style={{ justifyContent: 'space-between', gap: '0.8rem' }}>
        <h2 id="photo-preview-h" style={{ fontSize: '1.35rem' }}>{own ? 'Your photos' : 'Photos'}</h2>
        <Link href={manageHref} className="btn btn--soft btn--sm">{photos.length ? 'Add or change photos' : 'Add a photo'}</Link>
      </div>
      {photos.length ? (
        <>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>{photos.length} of {MAX_PHOTOS}. The first is the profile picture; the rest make the carousel on {own ? 'your' : 'the'} public profile.</p>
          <ol className="photo-strip" aria-label={own ? 'Your photos, in order' : 'Photos, in order'}>
            {photos.map((p, i) => (
              <li key={p.id}>
                <img src={adminPhotoSrc(p)} alt={p.alt} width={p.w} height={p.h} loading={i < 4 ? 'eager' : 'lazy'} style={focusStyle(p) ?? { objectPosition: `${DEFAULT_FOCUS.x}% ${DEFAULT_FOCUS.y}%` }} />
                <span className="small">{i === 0 ? 'Profile picture' : `Photo ${i + 1}`}{!isApproved(p) ? ' (waiting for review)' : ''}</span>
              </li>
            ))}
          </ol>
        </>
      ) : <p style={{ color: 'var(--muted)' }}>No photos yet. The illustrated placeholder shows until {own ? 'you add one' : 'one is added'}.</p>}
    </section>
  );
}
