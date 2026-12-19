// Sales per day for the last 14 days: one series, so one colour and no legend.
// Each day's column is the hover/focus target; a table view is one click away.
import { useState } from 'react';
import { formatPrice } from '../../utils/design';

const dayLabel = (iso, opts) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-PK', { timeZone: 'UTC', ...opts });

// A "nice" top for the axis: 1, 2, 2.5 or 5 × 10^n
const niceMax = (v) => {
  if (v <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v);
};
const short = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}k` : String(n));

export default function SalesChart({ days }) {
  const [active, setActive] = useState(null);
  const [table, setTable] = useState(false);
  const max = niceMax(Math.max(...days.map((d) => d.total)));
  const total = days.reduce((n, d) => n + d.total, 0);
  const orders = days.reduce((n, d) => n + d.orders, 0);

  return (
    <div className="sc">
      <div className="sc__head">
        <div>
          <span className="sc__label">Order value · last 14 days</span>
          <strong className="sc__hero">{formatPrice(total)}</strong>
          <span className="sc__sub">
            {orders} order{orders === 1 ? '' : 's'}, delivered or still open · cancelled not included
          </span>
        </div>
        <button type="button" className="sc__toggle" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? 'Show chart' : 'Show as table'}
        </button>
      </div>

      {table ? (
        <table className="sc__table">
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Orders</th>
              <th scope="col">Sales</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <th scope="row">{dayLabel(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</th>
                <td>{d.orders}</td>
                <td>{formatPrice(d.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="sc__plot" role="img" aria-label={`Sales over the last 14 days, ${formatPrice(total)} in total. Use “Show as table” for each day.`}>
          <div className="sc__axis" aria-hidden="true">
            {[max, max / 2, 0].map((v) => (
              <span key={v}>{short(v)}</span>
            ))}
          </div>
          <div className="sc__bars" onMouseLeave={() => setActive(null)}>
            <span className="sc__grid sc__grid--top" aria-hidden="true" />
            <span className="sc__grid sc__grid--mid" aria-hidden="true" />
            {days.map((d, i) => (
              <button
                key={d.date}
                type="button"
                className={`sc__col ${active === i ? 'on' : ''}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${dayLabel(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${formatPrice(d.total)}, ${d.orders} orders`}
              >
                <span className="sc__bar" style={{ height: `${(d.total / max) * 100}%` }} />
                {active === i && (
                  <span className={`sc__tip ${i > days.length - 5 ? 'sc__tip--left' : ''}`} role="tooltip">
                    <strong>{dayLabel(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
                    <span>{formatPrice(d.total)}</span>
                    <span>
                      {d.orders} order{d.orders === 1 ? '' : 's'}
                    </span>
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="sc__x" aria-hidden="true">
            {days.map((d, i) => (
              <span key={d.date}>{i % 2 === 1 || i === days.length - 1 ? dayLabel(d.date, { day: 'numeric', month: 'short' }) : ''}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
