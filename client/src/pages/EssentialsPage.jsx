import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import "../styles/Essentials.css";

const ESSENTIALS_SERVICES = [
  {
    title: "Snacks & Drinks",
    description: "Stay energized on your trip with fresh snacks delivered to you.",
    img: "/photos/img8.jpg",
    to: "/snacks-shop",
    cta: "Book Now",
  },
  {
    title: "Travel Kits",
    description: "Everything you need for a smooth journey in one quick kit.",
    img: "/photos/img9.jpg",
    to: "/travel-kit",
    cta: "Book Now",
  },
];

export default function EssentialsPage() {
  return (
    <div className="tb-essentials-page">
      <PageHero
        title="Travel Essentials Delivery"
        subtitle="Get travel essentials delivered quickly & reliably."
        icons={[]}
      />

      <section className="tb-essentials-content">
        <h2 className="tb-essentials-heading">Our Services</h2>

        <div className="tb-essentials-gallery">
          {ESSENTIALS_SERVICES.map((item) => (
            <div className="tb-essentials-card" key={item.title}>
              <img src={item.img} alt={item.title} />
              <h3>{item.title}</h3>
              <Link to={item.to} className="tb-essentials-btn">
                {item.cta}
              </Link>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
