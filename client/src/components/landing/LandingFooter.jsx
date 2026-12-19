import { Link } from 'react-router-dom';
import { Logo } from '../ui';
import { CATEGORIES } from '../../data/categories';

export default function LandingFooter({ onLanding = true }) {
  const link = (hash) => (onLanding ? hash : `/${hash}`);

  return (
    <footer className="l-footer">
      <div className="container">
        <div className="l-footer__top">
          <div className="l-footer__brand">
            <Logo />
            <p>The AI-powered website and store builder for small businesses and home-based sellers.</p>
          </div>
          <div className="l-footer__cols">
            <div>
              <h4>Product</h4>
              <a href={link('#how')}>How it works</a>
              <a href={link('#ai')}>AI Assistant</a>
              <a href={link('#features')}>Features</a>
              <a href={link('#pricing')}>Pricing</a>
            </div>
            <div>
              <h4>Made for</h4>
              {CATEGORIES.slice(0, 5).map((c) => (
                <a key={c.id} href={link('#examples')}>
                  {c.label}
                </a>
              ))}
            </div>
            <div>
              <h4>Account</h4>
              <Link to="/register">Create a store</Link>
              <Link to="/login">Log in</Link>
            </div>
          </div>
        </div>

        <div className="l-footer__word" aria-hidden="true">
          Moldify<span>.</span>
        </div>

        <div className="l-footer__bottom">
          <span>© {new Date().getFullYear()} Moldify. All rights reserved.</span>
          <span>Built by Byte Brothers</span>
        </div>
      </div>
    </footer>
  );
}
