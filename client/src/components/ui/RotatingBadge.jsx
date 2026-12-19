import { useId } from 'react';

// A slowly rotating circle of text, with a dot in the middle.
export default function RotatingBadge({ text = 'Designed by AI • Molded by you • ', size = 120, className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className={`rotating-badge ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <defs>
          <path id={id} d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text>
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="rotating-badge__center" />
    </div>
  );
}
