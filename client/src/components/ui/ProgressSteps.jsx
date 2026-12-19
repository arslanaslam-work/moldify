// Segmented progress bar with step labels (used by onboarding)
export default function ProgressSteps({ steps, current }) {
  return (
    <ol className="progress-steps" aria-label="Progress">
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'todo';
        return (
          <li
            key={label}
            className={`progress-steps__item progress-steps__item--${state}`}
            aria-current={state === 'active' ? 'step' : undefined}
          >
            <span className="progress-steps__bar">
              <span />
            </span>
            <span className="progress-steps__label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
