import {
  Sparkles, SlidersHorizontal, Package, BellRing, ShoppingCart, ClipboardList, BarChart3, Smartphone, Link2,
} from 'lucide-react';
import { RotatingBadge, SectionHeading } from '../ui';

const FEATURES = [
  { icon: SlidersHorizontal, title: 'No-code editor', text: 'Colours, fonts, layouts, banners and buttons — change anything with a click.' },
  { icon: Package, title: 'Products & inventory', text: 'Add products with photos, prices, categories and stock in minutes.' },
  { icon: BellRing, title: 'Low-stock alerts', text: 'Know before you run out. Sold-out items can’t be ordered.' },
  { icon: ShoppingCart, title: 'Cart & checkout', text: 'A smooth cart and cash-on-delivery checkout your customers trust.' },
  { icon: ClipboardList, title: 'Order management', text: 'Track every order from pending to shipped to delivered.' },
  { icon: BarChart3, title: 'Sales dashboard', text: 'Total sales, orders and bestsellers at a glance.' },
  { icon: Smartphone, title: 'Mobile-ready', text: 'Every store looks great on phones, tablets and laptops.' },
  { icon: Link2, title: 'Your own store link', text: 'A clean public URL to share on Instagram, WhatsApp and more.' },
];

export default function Features() {
  return (
    <section id="features" className="l-section l-section--soft">
      <div className="container">
        <SectionHeading
          eyebrow="Features"
          title={
            <>
              Everything to run your store, <em>in one place</em>
            </>
          }
          subtitle="Moldify isn’t just a pretty website. It’s the tools a small business needs to sell online every day."
        />
        <div className="bento">
          <article className="bento__big reveal">
            <div className="bento__big-icon">
              <Sparkles size={22} />
            </div>
            <h3>AI Design Assistant</h3>
            <p>
              Get several complete website designs made for your business — then apply the one you love
              with a single click.
            </p>
            <RotatingBadge className="bento__badge" size={118} text="Unique • by • default • Unique • by • default • " />
          </article>
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <article key={title} className="feature reveal" style={{ '--delay': `${(i % 4) * 70}ms` }}>
              <span className="feature__icon">
                <Icon size={19} />
              </span>
              <h3 className="feature__title">{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
