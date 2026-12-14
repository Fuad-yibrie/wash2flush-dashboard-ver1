export default function StatusBadge({ tone = 'neutral', children, className = '' }) {
  const classes = ['w2f-badge', `w2f-badge--${tone}`, className]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{children}</span>;
}
