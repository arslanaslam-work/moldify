export default function Card({ children, hover = false, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag className={`card ${hover ? 'card--hover' : ''} ${className}`} {...props}>
      {children}
    </Tag>
  );
}
