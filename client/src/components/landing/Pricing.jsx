import { Check } from 'lucide-react';
import { Button, SectionHeading } from '../ui';

// Plan names, prices and limits are placeholders — adjust before launch.
const PLANS = [
  {
    name: 'Starter',
    price: 'Free',
    period: 'forever',
    text: 'For trying Moldify and very small shops.',
    features: ['1 store with your own link', 'Up to 15 products', '3 AI design generations / month', 'Cash on delivery orders'],
    cta: 'Start free',
  },
  {
    name: 'Growth',
    price: 'Rs 999',
    period: 'per month',
    text: 'For growing businesses selling every week.',
    features: ['Unlimited products', '25 AI design generations / month', 'Low-stock alerts', 'Sales dashboard & bestsellers', 'Remove Moldify branding'],
    cta: 'Choose Growth',
    featured: true,
  },
  {
    name: 'Business',
    price: 'Rs 2,499',
    period: 'per month',
    text: 'For established brands that want more.',
    features: ['Everything in Growth', 'Unlimited AI designs', 'Custom domain (coming soon)', 'Priority support'],
    cta: 'Choose Business',
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="l-section">
      <div className="container">
        <SectionHeading
          align="center"
          eyebrow="Plans"
          title={
            <>
              Simple pricing for <em>small businesses</em>
            </>
          }
          subtitle="Start for free. Upgrade only when your store grows."
        />
        <div className="pricing">
          {PLANS.map((p, i) => (
            <article
              key={p.name}
              className={`plan reveal ${p.featured ? 'plan--featured' : ''}`}
              style={{ '--delay': `${i * 90}ms` }}
            >
              {p.featured && <span className="plan__tag">Most popular</span>}
              <h3 className="plan__name">{p.name}</h3>
              <p className="plan__text">{p.text}</p>
              <div className="plan__price">
                <span>{p.price}</span>
                <small>{p.period}</small>
              </div>
              <Button to="/register" variant={p.featured ? 'light' : 'primary'} fullWidth size="lg">
                {p.cta}
              </Button>
              <ul className="plan__features">
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={16} /> {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
