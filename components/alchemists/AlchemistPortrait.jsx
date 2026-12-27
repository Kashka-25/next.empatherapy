import Image from 'next/image';
import AlchemistAvatar from './AlchemistAvatar';
import { photoSrc, publicPhotos, focusStyle, PHOTO_QUALITY } from '@/lib/photos.mjs';

/**
 * The Alchemist's profile picture when they have one, otherwise the illustrated placeholder.
 * `label` false is for places where the surrounding link already names the person.
 *
 * The photo goes through the image optimiser, so a phone gets a copy sized for where it is shown (not the full
 * upload). `sizes` says how wide it is drawn, so the browser picks the right copy. `priority` is for the one portrait
 * at the top of a profile: it loads first. Everywhere else it loads only as it nears the screen.
 */
export default function AlchemistPortrait({ alchemist, label = true, sizes = '(max-width: 700px) 92vw, 360px', priority = false }) {
  const p = publicPhotos(alchemist)[0];
  if (!p) return <AlchemistAvatar alchemist={alchemist} label={label} />;
  return (
    <Image
      className="portrait-img"
      src={photoSrc(p)}
      alt={label ? p.alt : ''}
      width={p.w}
      height={p.h}
      sizes={sizes}
      quality={PHOTO_QUALITY}
      priority={priority}
      style={focusStyle(p)}
    />
  );
}
