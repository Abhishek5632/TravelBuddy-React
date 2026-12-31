import { Link } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/ServicesPage.css";

const SERVICES = [
  {
    title: "City Cab Service",
    description: "Reliable and fast cab service to reach your destinations.",
    img: "/photos/img2.jpg",
    to: "/cab",
    cta: "Book Now",
  },
  {
    title: "Local Guide",
    description: "Experienced guides to explore hidden gems safely.",
    img: "/photos/img4.jpg",
    to: "/guides",
    cta: "Book Now",
  },
  {
    title: "Travel Essentials Delivery",
    description: "Snacks, water, and essentials delivered to your location.",
    img: "/photos/img7.jpg",
    to: "/essentials",
    cta: "Order Now",
  },
];

export default function ServicesPage() {
  return (
    <div className="tb-services-page">
      <PageHero
        title="Local Services"
        subtitle="Find travel essentials, cabs, and guides near you quickly & safely."
        icons={["🚖", "🗺️", "🛒", "🏔️"]}
      />

      <section className="tb-services-content">
        <h2 className="tb-services-heading">Available Services</h2>

        <div className="tb-services-grid">
          {SERVICES.map((service) => (
            <div className="tb-service-card" key={service.title}>
              <img src={service.img} alt={service.title} />
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link to={service.to} className="tb-service-btn">
                {service.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
