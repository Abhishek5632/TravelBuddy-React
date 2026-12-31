export default function DriverCard({ driver, bordered = false }) {
  const stars = "★".repeat(Math.round(driver.rating || 0));

  return (
    <div className={`driver-card ${bordered ? "driver-card--bordered" : ""}`}>
      <div className="driver-header">
        <img src={driver.photo} alt={driver.name} className="driver-photo" />
        <div className="driver-name">{driver.name}</div>
        <div className="driver-rating">
          <span className="driver-stars">{stars}</span>
          {driver.rating} ({driver.reviews})
        </div>
      </div>

      <div className="driver-body">
        {driver.verified && (
          <span className="cab-badge cab-badge--verified">
            <i className="fas fa-check-circle" /> Verified
          </span>
        )}
        {driver.premium && (
          <span className="cab-badge cab-badge--premium">
            <i className="fas fa-crown" /> Premium
          </span>
        )}
        {driver.budget && (
          <span className="cab-badge cab-badge--budget">
            <i className="fas fa-coins" /> Budget Friendly
          </span>
        )}

        <div className="driver-info-row">
          <i className="fas fa-map-marker-alt" /> {driver.city}
        </div>
        <div className="driver-info-row">
          <i className="fas fa-car" /> {driver.vehicle}
        </div>
        <div className="driver-info-row">
          <i className="fas fa-clock" /> {driver.experience}
        </div>

        <div className="driver-languages">
          <strong>Languages:</strong>
          {driver.languages?.map((lang) => (
            <span key={lang}>{lang}</span>
          ))}
        </div>

        <div className="driver-contact-buttons">
          <a href={`tel:${driver.phone}`} className="driver-btn driver-btn--call">
            <i className="fas fa-phone" /> Call
          </a>
          <a
            href={`https://wa.me/${driver.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="driver-btn driver-btn--whatsapp"
          >
            <i className="fab fa-whatsapp" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
