import { useState } from 'react';
import { Sparkles, Check, RefreshCw, Palette, Type, LayoutTemplate, ImageUp } from 'lucide-react';
import { Badge, Button, SectionHeading, Spinner } from '../ui';
import StorePreview from '../storefront/StorePreview';
import { AI_BRIEFS } from '../../data/aiExamples';

const POINTS = [
  { icon: Palette, text: 'Personal colour palettes based on your category and brand personality' },
  { icon: Type, text: 'Font pairings and hero designs that match your audience' },
  { icon: LayoutTemplate, text: 'Several complete variations to compare side by side' },
  { icon: ImageUp, text: 'Upload your logo and get colours that complement it' },
];

function VariationCard({ v, selected, onSelect }) {
  const c = v.design.colors;
  return (
    <button type="button" className={`ai-var ${selected ? 'ai-var--active' : ''}`} onClick={onSelect}>
      <div className="ai-var__swatches">
        {[c.primary, c.secondary, c.accent, c.background].map((hex, i) => (
          <span key={i} style={{ background: hex }} />
        ))}
      </div>
      <div className="ai-var__name">
        {v.name}
        {selected && <Check size={14} />}
      </div>
      <div className="ai-var__meta">
        {v.design.typography.headingFont} · {v.design.layout.hero} hero
      </div>
    </button>
  );
}

export default function AiAssistantSection() {
  const [briefIndex, setBriefIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [thinking, setThinking] = useState(false);
  const brief = AI_BRIEFS[briefIndex];
  const variation = brief.variations[selected];

  // Plays the example for another business type
  const nextBrief = () => {
    setThinking(true);
    setTimeout(() => {
      setBriefIndex((i) => (i + 1) % AI_BRIEFS.length);
      setSelected(0);
      setThinking(false);
    }, 700);
  };

  return (
    <section id="ai" className="ai">
      <div className="container ai__grid">
        <div className="ai__copy">
          <SectionHeading
            dark
            eyebrow="AI Design Assistant"
            title={
              <>
                Your brand, <em>designed with you</em> — not from a template
              </>
            }
            subtitle="Describe your business and the assistant creates complete, ready-to-use designs: colours, typography, layouts and button styles. Pick one, then keep shaping it yourself."
          />
          <ul className="ai__points">
            {POINTS.map(({ icon: Icon, text }, i) => (
              <li key={text} className="reveal" style={{ '--delay': `${i * 80}ms` }}>
                <span>
                  <Icon size={17} />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <Button to="/register" variant="light" size="lg" arrow className="reveal">
            Try it with your business
          </Button>
        </div>

        <div className="ai__panel reveal" style={{ '--delay': '120ms' }}>
          <div className="ai__panel-head">
            <span className="ai__panel-title">
              <Sparkles size={16} /> Design brief
            </span>
            <Badge variant="dark">Example output</Badge>
          </div>
          <div className="ai__chips">
            {brief.brief.map((chip) => (
              <span key={chip} className="ai__chip">
                {chip}
              </span>
            ))}
            <button type="button" className="ai__regen" onClick={nextBrief} disabled={thinking}>
              {thinking ? <Spinner size={14} /> : <RefreshCw size={14} />} Another business
            </button>
          </div>

          <div className={`ai__vars ${thinking ? 'ai__vars--loading' : ''}`}>
            {brief.variations.map((v, i) => (
              <VariationCard key={v.name} v={v} selected={i === selected} onSelect={() => setSelected(i)} />
            ))}
          </div>

          <p className="ai__why">
            <Sparkles size={14} /> {variation.why}
          </p>

          <div className={`ai__preview ${thinking ? 'ai__vars--loading' : ''}`}>
            <StorePreview design={variation.design} store={brief.store} />
          </div>
        </div>
      </div>
    </section>
  );
}
