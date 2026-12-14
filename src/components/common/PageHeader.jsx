export default function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="w2f-page-header">
      <div>
        <h1 className="w2f-page-header__title">{title}</h1>
        {subtitle && <p className="w2f-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="w2f-page-header__actions">{actions}</div>}
    </header>
  );
}
