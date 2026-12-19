import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Spinner from './Spinner';

/**
 * Reusable button.
 * variant: primary | accent | secondary | ghost | light | outline-light | danger
 * size:    sm | md | lg
 * to   -> renders a router <Link>
 * href -> renders a plain <a> (e.g. "#pricing")
 * arrow -> adds an animated → after the label
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon: Icon,
  arrow = false,
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth && 'btn--full',
    !children && 'btn--icon-only',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? <Spinner size={16} /> : Icon && <Icon size={16} aria-hidden="true" />}
      {children}
      {arrow && !loading && <ArrowRight size={16} className="btn__arrow" aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} className={classes} disabled={loading || props.disabled} {...props}>
      {content}
    </button>
  );
}
