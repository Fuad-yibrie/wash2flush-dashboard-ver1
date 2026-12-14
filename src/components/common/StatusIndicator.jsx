export default function StatusIndicator({ tone = 'neutral', label, className = '' }) {
  const classes = ['w2f-indicator', `w2f-indicator--${tone}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      <span className="w2f-indicator__dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
