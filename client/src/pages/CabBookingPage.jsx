import { useMemo, useState } from "react";
import PageHero from "../components/PageHero";
import DriverCard from "../components/DriverCard";
import "../styles/CabBooking.css";

const LUXURY_DRIVERS = [
  {
    name: "Rajesh Kumar",
    city: "Jaipur",
    photo: "https://i.pravatar.cc/150?img=12",
    rating: 4.9,
    reviews: 156,
    experience: "8 years",
    vehicle: "SUV (Toyota Innova Crysta)",
    languages: ["Hindi", "English"],
    verified: true,
    premium: true,
    phone: "+919876543210",
    whatsapp: "919876543210",
  },
  {
    name: "Prakash Patil",
    city: "Mumbai",
    photo: "https://i.pravatar.cc/150?img=68",
    rating: 4.9,
    reviews: 278,
    experience: "12 years",
    vehicle: "SUV (Toyota Fortuner)",
    languages: ["Hindi", "English", "Marathi"],
    verified: true,
    premium: true,
    phone: "+919812345678",
    whatsapp: "919812345678",
  },
  {
    name: "Karan Mehta",
    city: "Delhi",
    photo: "https://i.pravatar.cc/150?img=14",
    rating: 4.9,
    reviews: 312,
    experience: "15 years",
    vehicle: "Sedan (Mercedes E-Class)",
    languages: ["Hindi", "English", "Punjabi"],
    verified: true,
    premium: true,
    phone: "+919898989898",
    whatsapp: "919898989898",
  },
  {
    name: "Deepak Joshi",
    city: "Manali",
    photo: "https://i.pravatar.cc/150?img=13",
    rating: 4.8,
    reviews: 124,
    experience: "10 years",
    vehicle: "SUV (BMW X5)",
    languages: ["Hindi", "English", "Himachali"],
    verified: true,
    premium: true,
    phone: "+919777777777",
    whatsapp: "919777777777",
  },
  {
    name: "Ravi Nair",
    city: "Goa",
    photo: "https://i.pravatar.cc/150?img=56",
    rating: 4.8,
    reviews: 145,
    experience: "9 years",
    vehicle: "SUV (Kia Carnival)",
    languages: ["Hindi", "English", "Malayalam"],
    verified: true,
    premium: true,
    phone: "+919666666666",
    whatsapp: "919666666666",
  },
];

const ECONOMY_DRIVERS = [
  {
    name: "Amit Sharma",
    city: "Goa",
    photo: "https://i.pravatar.cc/150?img=33",
    rating: 4.7,
    reviews: 203,
    experience: "10 years",
    vehicle: "Sedan",
    languages: ["Hindi", "English", "Konkani"],
    verified: true,
    budget: true,
    phone: "+9198789",
    whatsapp: "9198789",
  },
  {
    name: "Mohammed Saleem",
    city: "Delhi",
    photo: "https://i.pravatar.cc/150?img=15",
    rating: 4.5,
    reviews: 134,
    experience: "7 years",
    vehicle: "Sedan",
    languages: ["Hindi", "English", "Urdu"],
    verified: true,
    budget: true,
    phone: "+9199655",
    whatsapp: "9199655",
  },
  {
    name: "Vijay Singh",
    city: "Jaipur",
    photo: "https://i.pravatar.cc/150?img=32",
    rating: 4.4,
    reviews: 67,
    experience: "5 years",
    vehicle: "Tempo Traveller",
    languages: ["Hindi", "English"],
    verified: true,
    budget: true,
    phone: "+919769",
    whatsapp: "919769",
  },
  {
    name: "Dinesh Verma",
    city: "Rishikesh",
    photo: "https://i.pravatar.cc/150?img=67",
    rating: 4.6,
    reviews: 92,
    experience: "6 years",
    vehicle: "Hatchback",
    languages: ["Hindi", "English"],
    verified: true,
    budget: true,
    phone: "+9195987",
    whatsapp: "9195987",
  },
  {
    name: "Arjun Reddy",
    city: "Mumbai",
    photo: "https://i.pravatar.cc/150?img=59",
    rating: 4.5,
    reviews: 178,
    experience: "8 years",
    vehicle: "Sedan",
    languages: ["Hindi", "English", "Telugu"],
    verified: true,
    budget: true,
    phone: "+91932765",
    whatsapp: "91932765",
  },
  {
    name: "Sanjay Gupta",
    city: "Jaipur",
    photo: "https://i.pravatar.cc/150?img=60",
    rating: 4.4,
    reviews: 85,
    experience: "5 years",
    vehicle: "Sedan",
    languages: ["Hindi", "English"],
    verified: true,
    budget: true,
    phone: "+9191065",
    whatsapp: "9191065",
  },
  {
    name: "Rakesh Yadav",
    city: "Delhi",
    photo: "https://i.pravatar.cc/150?img=52",
    rating: 4.6,
    reviews: 112,
    experience: "7 years",
    vehicle: "Hatchback",
    languages: ["Hindi", "English"],
    verified: true,
    budget: true,
    phone: "+91906543",
    whatsapp: "91906543",
  },
  {
    name: "Naveen Kumar",
    city: "Rishikesh",
    photo: "https://i.pravatar.cc/150?img=8",
    rating: 4.5,
    reviews: 95,
    experience: "6 years",
    vehicle: "Sedan",
    languages: ["Hindi", "English"],
    verified: true,
    budget: true,
    phone: "+9189873",
    whatsapp: "9189873",
  },
];

const CONFIG = {
  luxury: {
    title: "Luxury Cab Services",
    subtitle: "Premium rides with verified luxury drivers for an unforgettable journey",
    heading: "Premium Drivers",
    subHeading: "Hand-picked luxury drivers with top ratings and excellent service.",
    cities: ["Jaipur", "Goa", "Manali", "Delhi", "Mumbai"],
    vehicles: [
      "SUV (Toyota Innova Crysta)",
      "SUV (BMW X5)",
      "Sedan (Mercedes E-Class)",
    ],
    drivers: LUXURY_DRIVERS,
    bordered: true,
  },
  economy: {
    title: "Economy Cab Services",
    subtitle: "Affordable, comfortable rides with trusted local drivers",
    heading: "Affordable Drivers",
    subHeading: "Verified, budget-friendly drivers for all destinations",
    cities: ["Goa", "Delhi", "Jaipur", "Mumbai", "Rishikesh"],
    vehicles: ["Sedan", "Hatchback", "Tempo Traveller"],
    drivers: ECONOMY_DRIVERS,
    bordered: false,
  },
  all: {
    title: "Cab Services",
    subtitle: "Compare luxury and economy cabs with verified drivers",
    heading: "All Verified Drivers",
    subHeading: "Search across luxury and budget-friendly rides",
    cities: ["Jaipur", "Goa", "Manali", "Delhi", "Mumbai", "Rishikesh"],
    vehicles: [
      "SUV (Toyota Innova Crysta)",
      "SUV (BMW X5)",
      "Sedan (Mercedes E-Class)",
      "Sedan",
      "Hatchback",
      "Tempo Traveller",
    ],
    drivers: [...LUXURY_DRIVERS, ...ECONOMY_DRIVERS],
    bordered: false,
  },
};

export default function CabBookingPage({ tier = "all" }) {
  const cfg = CONFIG[tier] || CONFIG.all;

  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [vehicle, setVehicle] = useState("");

  const filteredDrivers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cfg.drivers.filter((d) => {
      const matchSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.vehicle.toLowerCase().includes(q);
      const matchCity = !city || d.city === city;
      const matchVehicle = !vehicle || d.vehicle.includes(vehicle);
      return matchSearch && matchCity && matchVehicle;
    });
  }, [cfg.drivers, query, city, vehicle]);

  return (
    <>
      <PageHero title={cfg.title} subtitle={cfg.subtitle} icons={[]} />

      <main className="cab-content">
        <div className="cab-search-box">
          <div className="cab-search-wrapper">
            <input
              type="text"
              className="cab-search-input"
              placeholder="Search by name, city, vehicle..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <select
              className="cab-filter-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">All Cities</option>
              {cfg.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="cab-filter-select"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
            >
              <option value="">All Vehicles</option>
              {cfg.vehicles.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h2 className="cab-section-title">{cfg.heading}</h2>
        <p className="cab-section-sub">{cfg.subHeading}</p>

        {filteredDrivers.length > 0 ? (
          <div className="cab-drivers-grid">
            {filteredDrivers.map((driver) => (
              <DriverCard
                key={`${tier}-${driver.name}-${driver.city}`}
                driver={driver}
                bordered={cfg.bordered}
              />
            ))}
          </div>
        ) : (
          <div className="cab-no-results">
            <i className="fas fa-search cab-no-results-icon" />
            <h3>No drivers found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}
      </main>
    </>
  );
}
