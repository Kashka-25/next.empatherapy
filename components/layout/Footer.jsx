import Link from 'next/link';
import { TeaMark } from '@/components/art/Botanicals';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="wordmark"><TeaMark />Empatherapy</p>
            <p>Discover new pathways to yourself.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link href="/book">Book a session</Link></li>
              <li><Link href="/alchemists">Meet our Alchemists</Link></li>
              <li><Link href="/discover">Begin your discovery</Link></li>
              <li><Link href="/modalities">Explore Modalities</Link></li>
              <li><Link href="/knowledge">Knowledge feed</Link></li>
              <li><Link href="/shortlist">My shortlist</Link></li>
            </ul>
          </div>
          <div>
            <h4>Connect</h4>
            <ul>
              <li><Link href="/lighthouse">IntoTheLighthouse</Link></li>
              <li><Link href="/pause">Take a breath</Link></li>
              <li><Link href="/become-an-alchemist">Become an Alchemist</Link></li>
              <li><Link href="/admin/login">Alchemist sign in</Link></li>
              <li><a href="mailto:hello@empatherapy.co">hello@empatherapy.co</a></li>
            </ul>
          </div>
          <div>
            <h4>About</h4>
            <ul>
              <li><Link href="/about">Our philosophy</Link></li>
              <li><Link href="/about#how-we-work">How we work</Link></li>
              <li><Link href="/about#safety">Safety</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bar">
          <p>
            Empatherapy offers exploration and connection. It is not emergency or crisis care. If you are in danger,
            call your local emergency number (000 in Australia, 112 in India). In Australia, Lifeline is on 13 11 14.
          </p>
          <p>&copy; 2026 Empatherapy</p>
        </div>
      </div>
    </footer>
  );
}
