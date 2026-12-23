'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Button from '@/components/ui/Button';
import { TeaMark } from '@/components/art/Botanicals';

// Kept short on purpose (Cassidy, 21 Dec 2026): the philosophy first, booking second.
// The main button leads to the Alchemist directory (Cassidy, 23 Dec 2026: "Book a session should be meet our alchemists").
const links = [
  { href: '/#why', label: 'Why Empatherapy' },
  { href: '/lighthouse', label: 'IntoTheLighthouse' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setOpen(false); }, [pathname]);

  const isCurrent = (href) => (href.startsWith('/#') ? false : pathname.startsWith(href));

  return (
    <header className="site-nav">
      <nav className="site-nav__inner" aria-label="Main">
        <Link href="/" className="wordmark">
          <TeaMark />
          Empatherapy
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>

        <div id="site-nav-links" className={`nav-links${open ? ' open' : ''}`}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link" aria-current={isCurrent(l.href) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
          <Button href="/alchemists" size="sm">Meet our Alchemists</Button>
          {/* Cassidy, 23 Dec 2026: a way in for Alchemists from the main site, in the right-hand corner. */}
          <Link href="/admin/login" className="nav-link nav-link--quiet">Alchemist sign in</Link>
        </div>
      </nav>
    </header>
  );
}
