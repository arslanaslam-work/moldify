import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

export function LogoMark({ size = 30 }) {
  return (
    <svg className="logo__mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#121212" />
      <path
        d="M8.5 22.5V11.5c0-.9 1-1.3 1.7-.7L16 16l5.8-5.2c.7-.6 1.7-.2 1.7.7v11"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="23" r="2" fill="#e0703f" />
    </svg>
  );
}

export default function Logo({ to = '/', light = false, showMark = true }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo--light' : ''}`} aria-label={`${APP_NAME} home`}>
      {showMark && <LogoMark />}
      <span>
        {APP_NAME}
        <span className="logo__dot">.</span>
      </span>
    </Link>
  );
}
