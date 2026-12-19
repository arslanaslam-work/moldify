// Eyebrow + big serif title + optional subtitle.
// Wrap a word of the title in <em> for the muted italic accent.
export default function SectionHeading({ eyebrow, title, subtitle, align = 'left', dark = false, className = '' }) {
  const classes = [
    'section-heading',
    align === 'center' && 'section-heading--center',
    dark && 'section-heading--dark',
    'reveal',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {eyebrow && <span className="eyebrow" style={dark ? { color: 'var(--color-dark-muted)' } : undefined}>{eyebrow}</span>}
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
