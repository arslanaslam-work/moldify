import { UserPlus, Wand2, SlidersHorizontal, Rocket } from 'lucide-react';
import { SectionHeading } from '../ui';

const STEPS = [
  { icon: UserPlus, title: 'Tell us about your business', text: 'Sign up, pick your category and add your name, story, contact details and logo.' },
  { icon: Wand2, title: 'Let AI design your look', text: 'The assistant suggests colours, fonts and layouts that fit your brand — compare and pick one.' },
  { icon: SlidersHorizontal, title: 'Make it yours', text: 'Fine-tune every detail with simple controls and add your products, prices and stock.' },
  { icon: Rocket, title: 'Publish and sell', text: 'Share your store link. Customers browse, add to cart and order with cash on delivery.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className="l-section">
      <div className="container">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From idea to online store <em>in an afternoon</em>
            </>
          }
          subtitle="No developers, no design skills, no monthly agency bills. Just four simple steps."
        />
        <ol className="steps">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="step reveal" style={{ '--delay': `${i * 90}ms` }}>
              <div className="step__top">
                <span className="step__num">0{i + 1}</span>
                <span className="step__icon">
                  <Icon size={20} />
                </span>
              </div>
              <h3 className="step__title">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
