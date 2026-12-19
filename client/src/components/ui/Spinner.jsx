import { LoaderCircle } from 'lucide-react';

export default function Spinner({ size = 24, fullScreen = false }) {
  const icon = <LoaderCircle size={size} className="spinner" aria-label="Loading" />;
  return fullScreen ? <div className="spinner-screen">{icon}</div> : icon;
}
