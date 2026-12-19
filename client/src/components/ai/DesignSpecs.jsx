// Readable summary of a design config: palette, fonts, layout, style.
import { completeDesign, LABELS, orderedSections } from '../../utils/design';

export function Palette({ colors, size = 'md' }) {
  const keys = ['primary', 'secondary', 'accent', 'background', 'surface', 'text'];
  return (
    <div className={`palette palette--${size}`}>
      {keys.map((k) => (
        <span key={k} style={{ background: colors[k] }} title={`${k}: ${colors[k]}`} />
      ))}
    </div>
  );
}

export function DesignTags({ design }) {
  const d = completeDesign(design);
  return (
    <div className="design-tags">
      <span>
        {d.typography.headingFont} + {d.typography.bodyFont}
      </span>
      <span>{LABELS.hero[d.layout.hero]} hero</span>
      <span>{LABELS.productDisplay[d.layout.productDisplay]}</span>
      <span>{LABELS.imageStyle[d.style.imageStyle]} images</span>
    </div>
  );
}

// Full breakdown (used in the preview window)
export default function DesignSpecs({ design }) {
  const d = completeDesign(design);
  const rows = [
    ['Headings', `${d.typography.headingFont}${d.typography.headingCase === 'uppercase' ? ' (caps)' : ''}`],
    ['Body text', d.typography.bodyFont],
    ['Hero', LABELS.hero[d.layout.hero]],
    ['Navigation', LABELS.nav[d.layout.nav]],
    ['Products', LABELS.productDisplay[d.layout.productDisplay]],
    ['Buttons', `${LABELS.buttonStyle[d.buttons.style]} · ${d.buttons.radius}px`],
    ['Images', LABELS.imageStyle[d.style.imageStyle]],
    ['Background', LABELS.background[d.style.background]],
    ['Spacing', LABELS.spacing[d.style.spacing]],
    ['Borders', LABELS.borders[d.style.borders]],
    ['Decoration', LABELS.decoration[d.style.decoration]],
  ];
  return (
    <div className="design-specs">
      <div className="design-specs__colors">
        {Object.entries(d.colors).map(([k, v]) => (
          <div key={k} className="design-specs__color">
            <span style={{ background: v }} />
            <small>{k}</small>
            <code>{v}</code>
          </div>
        ))}
      </div>
      <dl className="design-specs__list">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="design-specs__sections">
        <span>Page sections</span>
        <ol>
          {orderedSections(d).map((s) => (
            <li key={s}>{LABELS.sections[s]}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
