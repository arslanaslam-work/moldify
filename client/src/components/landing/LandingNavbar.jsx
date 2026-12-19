import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button, Logo } from '../ui';
import useAuth from '../../hooks/useAuth';

const LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#ai', label: 'AI Assistant' },
  { href: '#features', label: 'Features' },
  { href: '#examples', label: 'Examples' },
  { href: '#pricing', label: 'Pricing' },
];

export default function LandingNavbar({ onLanding = true }) {
  const { isAuthenticated, hasStore } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Off the landing page, section links point back to it
  const link = (href) => (onLanding ? href : `/${href}`);

  const actions = isAuthenticated ? (
    <Button to={hasStore ? '/dashboard' : '/onboarding'} arrow>
      {hasStore ? 'Dashboard' : 'Finish setup'}
    </Button>
  ) : (
    <>
      <Button to="/login" variant="ghost">
        Log in
      </Button>
      <Button to="/register">Get started</Button>
    </>
  );

  return (
    <header className={`l-nav ${scrolled ? 'l-nav--scrolled' : ''}`}>
      <div className="container l-nav__inner">
        <Logo />
        <nav className="l-nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.href} href={link(l.href)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="l-nav__actions">{actions}</div>
        <button
          type="button"
          className="l-nav__burger"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`l-nav__drawer ${open ? 'l-nav__drawer--open' : ''}`}>
        <nav aria-label="Mobile">
          {LINKS.map((l) => (
            <a key={l.href} href={link(l.href)} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="l-nav__drawer-actions" onClick={() => setOpen(false)}>
          {actions}
        </div>
      </div>
    </header>
  );
}
