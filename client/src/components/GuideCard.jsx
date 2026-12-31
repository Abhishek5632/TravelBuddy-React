export default function GuideCard({ guide }) {
  const stars = "★".repeat(Math.round(guide.rating || 0));
  const specialty = guide.specialization || guide.activity;
  const specialtyIcon = guide.specialization ? "fa-landmark" : "fa-mountain";

  return (
    <div className="guide-card">
      <div className="guide-header">
        <img src={guide.photo} alt={guide.name} className="guide-photo" />
        <div className="guide-name">{guide.name}</div>
        <div className="guide-rating">
          <span className="guide-stars">{stars}</span>
          {guide.rating} ({guide.reviews})
        </div>
      </div>

      <div className="guide-body">
        {guide.verified && (
          <span className="guide-badge guide-badge-verified">
            <i className="fas fa-check-circle" /> Verified
          </span>
        )}
        {specialty && (
          <span className="guide-badge guide-badge-adventure">
            <i className={`fas ${specialtyIcon}`} /> {specialty}
          </span>
        )}

        <div className="guide-info-row">
          <i className="fas fa-map-marker-alt" /> {guide.city}
        </div>
        <div className="guide-info-row">
          <i className="fas fa-clock" /> {guide.experience} Experience
        </div>

        <div className="guide-languages">
          <strong>Languages:</strong>
          {guide.languages?.map((lang) => (
            <span key={lang}>{lang}</span>
          ))}
        </div>

        <div className="guide-contact-buttons">
          <a href={`tel:${guide.phone}`} className="guide-btn guide-btn-call">
            <i className="fas fa-phone" /> Call
          </a>
          <a
            href={`https://wa.me/${guide.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="guide-btn guide-btn-whatsapp"
          >
            <i className="fab fa-whatsapp" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
