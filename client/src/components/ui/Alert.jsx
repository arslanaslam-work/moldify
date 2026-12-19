import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';

const ICONS = { error: CircleAlert, success: CircleCheck, info: Info, warning: TriangleAlert };

/** type: error | success | info | warning. `details` is an optional list of messages. */
export default function Alert({ type = 'info', children, details }) {
  const Icon = ICONS[type] || Info;
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        {children}
        {details?.length > 0 && (
          <ul>
            {details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
