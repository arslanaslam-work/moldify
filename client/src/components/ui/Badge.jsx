// variant: default | accent | dark. dot=true adds a small accent dot.
export default function Badge({ children, variant = 'default', dot = false, className = '', ...props }) {
  return (
    <span className={`badge ${variant !== 'default' ? `badge--${variant}` : ''} ${className}`} {...props}>
      {dot && <span className="badge__dot" />}
      {children}
    </span>
  );
}
