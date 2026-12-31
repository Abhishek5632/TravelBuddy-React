import { useMemo, useState } from "react";
import PageHero from "../components/pagehero";
import GuideCard from "../components/GuideCard";
import "../styles/AdventureGuide.css";

const GUIDES = [
  {
    name: "Amit Rawat",
    city: "Rishikesh",
    activity: "Rafting",
    photo: "https://i.pravatar.cc/150?img=51",
    rating: 4.9,
    reviews: 230,
    experience: "10 years",
    languages: ["Hindi", "English"],
    verified: true,
    phone: "1234",
    whatsapp: "1234",
  },
  {
    name: "Priya Thapa",
    city: "Manali",
    activity: "Trekking",
    photo: "https://i.pravatar.cc/150?img=56",
    rating: 4.8,
    reviews: 190,
    experience: "8 years",
    languages: ["Hindi", "English", "Nepali"],
    verified: true,
    phone: "1234",
    whatsapp: "1234",
  },
  {
    name: "Karan Bisht",
    city: "Leh",
    activity: "Biking",
    photo: "https://i.pravatar.cc/150?img=33",
    rating: 4.9,
    reviews: 250,
    experience: "12 years",
    languages: ["Hindi", "English"],
    verified: true,
    phone: "1234",
    whatsapp: "1234",
  },
  {
    name: "Sahil Mehta",
    city: "Goa",
    activity: "Paragliding",
    photo: "https://i.pravatar.cc/150?img=47",
    rating: 4.7,
    reviews: 180,
    experience: "9 years",
    languages: ["Hindi", "English"],
    verified: true,
    phone: "1234",
    whatsapp: "1234",
  },
  {
    name: "Anita Rana",
    city: "Shimla",
    activity: "Camping",
    photo: "https://i.pravatar.cc/150?img=48",
    rating: 4.8,
    reviews: 165,
    experience: "7 years",
    languages: ["Hindi", "English"],
    verified: true,
    phone: "1234",
    whatsapp: "1234",
  },
];

const CITIES = ["Manali", "Rishikesh", "Leh", "Goa", "Shimla"];
const ACTIVITIES = ["Trekking", "Rafting", "Paragliding", "Biking", "Camping"];

export default function AdventureGuidePage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [activity, setActivity] = useState("");

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter((g) => {
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.city.toLowerCase().includes(q) ||
        g.activity.toLowerCase().includes(q);
      const matchesCity = !city || g.city === city;
      const matchesActivity = !activity || g.activity === activity;
      return matchesQuery && matchesCity && matchesActivity;
    });
  }, [query, city, activity]);

  return (
    <>
      <PageHero
        title="Adventure Guides"
        subtitle="Meet expert adventure guides ready to lead unforgettable journeys."
        icons={[]}
      />

      <section className="page-content">
        <div className="ag-search-box">
          <div className="ag-search-wrapper">
            <input
              type="text"
              className="ag-search-input"
              placeholder="Search by name, city or adventure..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <select
              className="ag-filter-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="ag-filter-select"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
            >
              <option value="">All Activities</option>
              {ACTIVITIES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h2 className="ag-section-title">Top Adventure Experts</h2>

        {filteredGuides.length > 0 ? (
          <div className="ag-grid">
            {filteredGuides.map((guide) => (
              <GuideCard key={guide.name} guide={guide} />
            ))}
          </div>
        ) : (
          <div className="ag-no-results">
            <h3>No guides found</h3>
            <p>Try adjusting search or filters</p>
          </div>
        )}
      </section>
    </>
  );
}
