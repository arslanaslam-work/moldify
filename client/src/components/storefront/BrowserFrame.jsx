import { Lock } from 'lucide-react';

// A simple browser window around a preview
export default function BrowserFrame({ url = 'moldify.app', children, className = '' }) {
  return (
    <div className={`browser-frame ${className}`}>
      <div className="browser-frame__bar">
        <div className="browser-frame__dots">
          <span />
          <span />
          <span />
        </div>
        <div className="browser-frame__url">
          <Lock size={10} /> {url}
        </div>
        <div style={{ width: 39 }} />
      </div>
      <div className="browser-frame__body">{children}</div>
    </div>
  );
}
