import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <div className="not-found container">
      <div className="not-found__inner">
        <span className="not-found__code">404</span>
        <h1 className="not-found__title">
          This page took a <em>different shape.</em>
        </h1>
        <p>The page you’re looking for doesn’t exist or has moved.</p>
        <Button to="/" arrow>
          Back to home
        </Button>
      </div>
    </div>
  );
}
