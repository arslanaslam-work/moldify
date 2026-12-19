// Step 0 of the brief: redesign the current website or start from a brief,
// and (optionally) which design directions to explore.
import { Wand2, PenLine, Check } from 'lucide-react';

const MAX_DIRECTIONS = 3;

export default function RedesignOptions({ mode, setMode, directions, setDirections, available = [], recommended = [] }) {
  const toggle = (key) =>
    setDirections((list) => (list.includes(key) ? list.filter((k) => k !== key) : list.length < MAX_DIRECTIONS ? [...list, key] : list));

  return (
    <div className="redesign">
      <div className="redesign__modes" role="radiogroup" aria-label="What should the assistant do?">
        <button type="button" role="radio" aria-checked={mode === 'redesign'} className={`redesign__mode ${mode === 'redesign' ? 'on' : ''}`} onClick={() => setMode('redesign')}>
          <Wand2 size={18} />
          <span>
            <strong>Redesign my current store</strong>
            <small>Reviews your website, finds what’s weak and proposes better versions.</small>
          </span>
        </button>
        <button type="button" role="radio" aria-checked={mode === 'brief'} className={`redesign__mode ${mode === 'brief' ? 'on' : ''}`} onClick={() => setMode('brief')}>
          <PenLine size={18} />
          <span>
            <strong>New look from my brief</strong>
            <small>Starts fresh from your answers below.</small>
          </span>
        </button>
      </div>

      {available.length > 0 && (
        <div className="redesign__dirs">
          <p>
            <strong>Design directions</strong> — pick up to {MAX_DIRECTIONS}, or leave empty and the assistant will choose for a{' '}
            business like yours.
          </p>
          <div className="chips">
            {available.map((d) => {
              const on = directions.includes(d.key);
              return (
                <button
                  key={d.key}
                  type="button"
                  className={`chip ${on ? 'chip--on' : ''}`}
                  aria-pressed={on}
                  disabled={!on && directions.length >= MAX_DIRECTIONS}
                  onClick={() => toggle(d.key)}
                >
                  {on && <Check size={13} />} {d.label}
                  {!on && recommended.includes(d.key) && <span className="chip__dot" title="Suggested for your category" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
