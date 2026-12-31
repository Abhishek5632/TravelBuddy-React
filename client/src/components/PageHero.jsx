import "../styles/PageHero.css";

export default function PageHero({
  title,
  subtitle,
  icons = ["🌍", "✈️", "🏖️", "🏔️"],
}) {
  return (
    <section className="page-hero">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}

      {icons.length > 0 && (
        <div className="floating-icons">
          {icons.map((icon, index) => (
            <span key={`${icon}-${index}`}>{icon}</span>
          ))}
        </div>
      )}
    </section>
  );
}
