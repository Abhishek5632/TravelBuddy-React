import { Link } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/Guides.css";

const GUIDE_CATEGORIES = [
  {
    title: "City Explorer",
    description: "Your personal guide for museums, markets & hidden gems.",
    image: "/photos 6.49.47 PM/img5.jpg",
    to: "/city-guide",
    cta: "Book Now",
  },
  {
    title: "Adventure Specialist",
    description: "Expert in trekking, hiking, and nature trails for thrill seekers.",
    image: "/photos 6.49.47 PM/img6.jpg",
    to: "/adventure-guide",
    cta: "Book Now",
  },
];

export default function GuidesPage() {
  return (
    <>
      <PageHero
        title="Local Guides"
        subtitle="Explore destinations with expert locals who know the city best."
        icons={[]}
      />

      <section className="guides-content">
        <h2 className="guides-heading">Meet Our Guides</h2>

        <div className="guides-gallery">
          {GUIDE_CATEGORIES.map((item) => (
            <div className="guides-card" key={item.title}>
              <img src={item.image} alt={item.title} />
              <h3>{item.title}</h3>
              <Link to={item.to} className="guides-btn">
                {item.cta}
              </Link>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
