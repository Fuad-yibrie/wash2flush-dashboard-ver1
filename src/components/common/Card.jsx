export default function Card({
  title,
  subtitle,
  headerRight,
  highlight = false,
  className = '',
  children,
}) {
  const classes = [
    'w2f-card',
    highlight ? 'w2f-card--highlight' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes}>
      {(title || subtitle || headerRight) && (
        <header className="w2f-card__header">
          <div>
            {title && <h2 className="w2f-card__title">{title}</h2>}
            {subtitle && <p className="w2f-card__subtitle">{subtitle}</p>}
          </div>
          {headerRight && <div>{headerRight}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
