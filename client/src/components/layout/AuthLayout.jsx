// Split-screen layout for login & register:
// form on the left, a visual panel of example storefronts on the right.
import { Link } from 'react-router-dom';
import { Logo } from '../ui';
import ScaledFrame from '../storefront/ScaledFrame';
import StorefrontMockup from '../storefront/StorefrontMockup';
import { SHOWCASE } from '../../data/showcase';

const FAN = [SHOWCASE[2], SHOWCASE[0], SHOWCASE[3]];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <div className="auth__form-side">
        <header className="auth__header">
          <Logo />
          <Link to="/" className="auth__back">
            Back to home
          </Link>
        </header>

        <main className="auth__main">
          <div className="auth__card">
            <div className="auth__intro">
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            {children}
            {footer && <div className="auth__footer">{footer}</div>}
          </div>
        </main>

        <p className="auth__legal">© {new Date().getFullYear()} Moldify</p>
      </div>

      <aside className="auth__visual" aria-hidden="true">
        <div className="auth__visual-inner">
          <div className="auth__fan">
            {FAN.map((item, i) => (
              <div key={item.id} className={`auth__phone auth__phone--${i}`}>
                <ScaledFrame baseWidth={420} fill className="auth__phone-frame">
                  <StorefrontMockup design={item.design} store={item.store} compact />
                </ScaledFrame>
              </div>
            ))}
          </div>
          <div className="auth__quote">
            <h2>
              Molded around <em>your brand.</em>
            </h2>
            <p>Bakeries, boutiques, restaurants and makers — each with a store that looks like no one else’s.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
