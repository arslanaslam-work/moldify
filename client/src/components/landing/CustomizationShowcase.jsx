// Live demo of the customization system: every control edits a real
// design config and the storefront re-renders through CSS variables —
// exactly how the owner's editor will work in Stage 5.
import { useMemo, useState } from 'react';
import { SectionHeading } from '../ui';
import StorePreview from '../storefront/StorePreview';
import { SHOWCASE } from '../../data/showcase';
import { mergeDesign } from '../../utils/design';

const PALETTES = [
  { name: 'Ink', colors: { primary: '#111111', secondary: '#d9d6cf', accent: '#b89b72', background: '#ffffff', surface: '#efeeea', text: '#111111', muted: '#77746f' } },
  { name: 'Terracotta', colors: { primary: '#b8502e', secondary: '#f1c7a8', accent: '#3f5e4b', background: '#fdf7f1', surface: '#f4e4d6', text: '#2c1b13', muted: '#86685a' } },
  { name: 'Sage', colors: { primary: '#3f5e4b', secondary: '#cfdcc6', accent: '#d39a5c', background: '#f7f8f3', surface: '#e6ece0', text: '#1e2a22', muted: '#6c786f' } },
  { name: 'Blush', colors: { primary: '#9b4d5c', secondary: '#ecc9c3', accent: '#c9a66b', background: '#fbf3f1', surface: '#f3e1dc', text: '#3d2327', muted: '#8f6f72' } },
  { name: 'Midnight', colors: { primary: '#8ab4ff', secondary: '#24324d', accent: '#ffcf6b', background: '#0f1420', surface: '#182033', text: '#eef2fb', muted: '#97a3bd' } },
];

const FONT_PAIRS = [
  { name: 'Editorial', headingFont: 'Instrument Serif', bodyFont: 'Inter', headingWeight: 400 },
  { name: 'Classic', headingFont: 'Playfair Display', bodyFont: 'DM Sans', headingWeight: 700 },
  { name: 'Modern', headingFont: 'Space Grotesk', bodyFont: 'Inter', headingWeight: 700 },
  { name: 'Friendly', headingFont: 'Quicksand', bodyFont: 'Nunito', headingWeight: 700 },
];

const HEROES = [
  ['curved', 'Curved'],
  ['centered', 'Centered'],
  ['split', 'Split'],
  ['editorial', 'Editorial'],
  ['fullBleed', 'Full bleed'],
];
const DISPLAYS = [
  ['grid', 'Grid'],
  ['list', 'List'],
  ['masonry', 'Masonry'],
  ['carousel', 'Carousel'],
];
const BUTTONS = [
  ['pill', 'Pill', 40],
  ['solid', 'Square', 4],
  ['outline', 'Outline', 8],
];

function Chips({ options, value, onChange, label }) {
  return (
    <div className="custom__chips" role="radiogroup" aria-label={label}>
      {options.map(([val, text]) => (
        <button
          key={val}
          type="button"
          role="radio"
          aria-checked={value === val}
          className={`custom__chip ${value === val ? 'custom__chip--active' : ''}`}
          onClick={() => onChange(val)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function CustomizationShowcase() {
  const base = SHOWCASE[0];
  const [palette, setPalette] = useState(0);
  const [fonts, setFonts] = useState(0);
  const [hero, setHero] = useState('curved');
  const [display, setDisplay] = useState('grid');
  const [button, setButton] = useState('pill');

  const design = useMemo(() => {
    const btn = BUTTONS.find((b) => b[0] === button);
    return mergeDesign(base.design, {
      colors: PALETTES[palette].colors,
      typography: FONT_PAIRS[fonts],
      layout: { hero, productDisplay: display },
      buttons: { style: button, radius: btn[2] },
    });
  }, [base.design, palette, fonts, hero, display, button]);

  return (
    <section id="customize" className="l-section l-section--soft custom">
      <div className="container">
        <SectionHeading
          eyebrow="Customization"
          title={
            <>
              Change anything. <em>See it instantly.</em>
            </>
          }
          subtitle="Try it right here — this is the same design engine your store will use."
        />

        <div className="custom__grid">
          <div className="custom__controls reveal">
            <div className="custom__group">
              <span className="custom__label">Colours</span>
              <div className="custom__palettes">
                {PALETTES.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    className={`custom__palette ${palette === i ? 'custom__palette--active' : ''}`}
                    onClick={() => setPalette(i)}
                    aria-label={`${p.name} palette`}
                    aria-pressed={palette === i}
                  >
                    <span style={{ background: p.colors.primary }} />
                    <span style={{ background: p.colors.secondary }} />
                    <span style={{ background: p.colors.background }} />
                  </button>
                ))}
              </div>
            </div>

            <div className="custom__group">
              <span className="custom__label">Typography</span>
              <div className="custom__fonts">
                {FONT_PAIRS.map((f, i) => (
                  <button
                    key={f.name}
                    type="button"
                    className={`custom__font ${fonts === i ? 'custom__font--active' : ''}`}
                    onClick={() => setFonts(i)}
                    aria-pressed={fonts === i}
                  >
                    <span style={{ fontFamily: `'${f.headingFont}', serif` }}>Aa</span>
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="custom__group">
              <span className="custom__label">Hero section</span>
              <Chips label="Hero section" options={HEROES} value={hero} onChange={setHero} />
            </div>

            <div className="custom__group">
              <span className="custom__label">Product display</span>
              <Chips label="Product display" options={DISPLAYS} value={display} onChange={setDisplay} />
            </div>

            <div className="custom__group">
              <span className="custom__label">Buttons</span>
              <Chips label="Buttons" options={BUTTONS} value={button} onChange={setButton} />
            </div>
          </div>

          <div className="custom__preview reveal" style={{ '--delay': '100ms' }}>
            <StorePreview design={design} store={base.store} />
          </div>
        </div>
      </div>
    </section>
  );
}
