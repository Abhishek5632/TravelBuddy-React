import { useMemo, useState } from "react";
import PageHero from "../components/PageHero";
import GuideCard from "../components/GuideCard";
import "../styles/AdventureGuide.css";
import "../styles/CityGuide.css";

const CITY_GUIDES = [
  { name: "Rohan Verma", city: "Delhi", specialization: "Heritage", photo: "https://i.pravatar.cc/150?img=12", rating: 4.9, reviews: 210, experience: "9 years", languages: ["Hindi", "English"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Sneha Kapoor", city: "Mumbai", specialization: "Food Tour", photo: "https://i.pravatar.cc/150?img=44", rating: 4.8, reviews: 190, experience: "7 years", languages: ["Hindi", "English", "Marathi"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Arjun Singh", city: "Jaipur", specialization: "Cultural", photo: "https://i.pravatar.cc/150?img=29", rating: 4.7, reviews: 160, experience: "8 years", languages: ["Hindi", "English"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Kavita Nair", city: "Bangalore", specialization: "Nightlife", photo: "https://i.pravatar.cc/150?img=50", rating: 4.9, reviews: 240, experience: "10 years", languages: ["Hindi", "English", "Kannada"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Rahul Mehta", city: "Kolkata", specialization: "Heritage", photo: "https://i.pravatar.cc/150?img=60", rating: 4.6, reviews: 130, experience: "6 years", languages: ["Hindi", "English", "Bengali"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Pooja Sharma", city: "Delhi", specialization: "Shopping", photo: "https://i.pravatar.cc/150?img=23", rating: 4.8, reviews: 180, experience: "7 years", languages: ["Hindi", "English"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Aman Tiwari", city: "Jaipur", specialization: "Heritage", photo: "https://i.pravatar.cc/150?img=27", rating: 4.5, reviews: 120, experience: "5 years", languages: ["Hindi", "English"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Neha Patel", city: "Mumbai", specialization: "Shopping", photo: "https://i.pravatar.cc/150?img=45", rating: 4.9, reviews: 260, experience: "9 years", languages: ["Hindi", "English", "Gujarati"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Rakesh Das", city: "Kolkata", specialization: "Food Tour", photo: "https://i.pravatar.cc/150?img=32", rating: 4.7, reviews: 150, experience: "6 years", languages: ["Hindi", "English", "Bengali"], verified: true, phone: "1234", whatsapp: "1234" },
  { name: "Simran Kaur", city: "Delhi", specialization: "Cultural", photo: "https://i.pravatar.cc/150?img=38", rating: 4.8, reviews: 200, experience: "8 years", languages: ["Hindi", "English", "Punjabi"], verified: true, phone: "1234", whatsapp: "1234" },
];

const CITIES = ["Delhi", "Mumbai", "Jaipur", "Kolkata", "Bangalore"];
const SPECIALIZATIONS = ["Heritage", "Food Tour", "Nightlife", "Cultural", "Shopping"];

export default function CityGuidePage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [specialization, setSpecialization] = useState("");

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CITY_GUIDES.filter((g) => {
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.city.toLowerCase().includes(q) ||
        g.specialization.toLowerCase().includes(q);
      const matchesCity = !city || g.city === city;
      const matchesSpec = !specialization || g.specialization === specialization;
      return matchesQuery && matchesCity && matchesSpec;
    });
  }, [query, city, specialization]);

  return (
    <>
      <PageHero
        title="City Explore Guides"
        subtitle="Discover hidden gems and local experiences with expert city guides."
        icons={[]}
      />

      <section className="page-content">
        <div className="ag-search-box">
          <div className="ag-search-wrapper">
            <input
              type="text"
              className="ag-search-input"
              placeholder="Search by name, city, or specialization..."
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
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            >
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h2 className="ag-section-title">Top City Guides</h2>

        {filteredGuides.length > 0 ? (
          <div className="ag-grid">
            {filteredGuides.map((guide) => (
              <GuideCard key={`${guide.name}-${guide.city}`} guide={guide} />
            ))}
          </div>
        ) : (
          <div className="ag-no-results">
            <i className="fas fa-search" />
            <h3>No guides found</h3>
          </div>
        )}
      </section>
    </>
  );
}
