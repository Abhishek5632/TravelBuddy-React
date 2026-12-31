import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FloatingChatbot from "../components/FloatingChatbot";
import "../styles/Home.css";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";
const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? ""
    : "https://travelbuddy-hluu.onrender.com");

const EXAMPLE_ROOMS = [
  {
    id: "example-kasol",
    name: "Kasol Weekend Gang",
    destination: "Kasol",
    memberCount: 5,
    example: "Example: 3-day cafe & trek crew",
  },
  {
    id: "example-jhansi",
    name: "Jhansi Heritage Run",
    destination: "Jhansi",
    memberCount: 4,
    example: "Example: Shared cab + stay split",
  },
  {
    id: "example-goa",
    name: "South Goa Workation",
    destination: "Goa",
    memberCount: 6,
    example: "Example: Villa + @ai food stops",
  },
];

// Approximate cost per person (checked Dec 2026). Not live prices.
const DESTINATIONS = [
  { name: "Rishikesh", min: 4500, max: 7000, note: "3 days · travel from Delhi included", img: "/destinations/rishikesh.jpg" },
  { name: "Hampi", min: 5000, max: 9000, note: "3 days · rough estimate", img: "/destinations/hampi.jpg" },
  { name: "Jaipur", min: 5000, max: 10000, note: "3 days · rough estimate", img: "/destinations/jaipur.jpg" },
  { name: "Varanasi", min: 6000, max: 10000, note: "3 days · rough estimate", img: "/destinations/varanasi.jpg" },
  { name: "Goa", min: 7000, max: 14000, note: "3 days · travel to Goa extra", img: "/destinations/goa.jpg" },
  { name: "Kasol", min: 7000, max: 12000, note: "4 days · rough estimate", img: "/destinations/kasol.jpg" },
  { name: "Manali", min: 12000, max: 18000, note: "3-4 days · mid-range", img: "/destinations/manali.jpg" },
  { name: "Sikkim", min: 15000, max: 24000, note: "7 days · shared room", img: "/destinations/sikkim.jpg" },
  { name: "Leh-Ladakh", min: 18000, max: 25000, note: "5-7 days · flights extra", img: "/destinations/leh-ladakh.jpg" },
  { name: "Lakshadweep", min: 40000, max: 60000, note: "4-5 days · from Kochi", img: "/destinations/lakshadweep.jpg" },
  { name: "Dubai", min: 47000, max: 78000, note: "4 nights · budget trip", img: "/destinations/dubai.jpg" },
  { name: "Thailand", min: 50000, max: 75000, note: "Flights included", img: "/destinations/thailand.jpg" },
  { name: "Bali", min: 50000, max: 95000, note: "Flights included", img: "/destinations/bali.jpg" },
  { name: "Maldives", min: 60000, max: 70000, note: "5 nights · flights included", img: "/destinations/maldives.jpg" },
  { name: "Kashmir Luxury", min: 70000, max: 105000, note: "5 days · luxury stay", img: "/destinations/kashmir.jpg" },
  { name: "Australia", min: 150000, max: 250000, note: "7 days · flights included", img: "/destinations/australia.jpg" },
];

// low budgets ke liye chhote steps, bade budgets ke liye bade steps
const BUDGET_STEPS = [
  5000, 6000, 7000, 8000, 10000, 12000, 15000, 18000, 20000, 25000, 30000,
  40000, 47000, 50000, 60000, 70000, 80000, 100000, 125000, 150000, 200000,
];

// jab tak photo nahi daali, tab tak ye teal box dikhega
const PHOTO_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#00897b"/></svg>'
  );

const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

const HOW_IT_WORKS = [
  {
    title: "Create a Profile",
    description: "Tell us about yourself, your travel style, and dream destinations",
    icon: "fa-user-plus",
    variant: "teal",
  },
  {
    title: "Match with TravelBuddies",
    description: "Our algorithm connects you with like-minded travelers",
    icon: "fa-users",
    variant: "teal",
  },
  {
    title: "Chat & Plan Your Trip",
    description: "Connect, chat, and plan your perfect adventure together",
    icon: "fa-comments",
    variant: "teal",
  },
];

const SAFETY_FEATURES = [
  {
    title: "Block & Report",
    description: "Report anyone who makes you feel unsafe",
    icon: "fa-shield-halved",
    variant: "coral",
  },
  {
    title: "Live Location & SOS",
    description: "Share your location with people you trust",
    icon: "fa-triangle-exclamation",
    variant: "coral",
  },
  {
    title: "Connections-only Chat",
    description: "Only people you have accepted can message you",
    icon: "fa-lock",
    variant: "coral",
  },
];

const TESTIMONIALS = [
  {
    name: "Kavya",
    handle: "@kavya_wanderlust",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face",
    quote: "Met my roommate on TravelBuddy! Now we're planning our Europe backpacking trip together 🎒✈️",
    likes: 234,
    comments: 45,
  },
  {
    name: "Rohit",
    handle: "@rohit_explores",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face",
    quote: "Budget Goa trip with strangers turned friends ❤️ TravelBuddy made it happen! Already planning the next one",
    likes: 189,
    comments: 32,
  },
  {
    name: "Ananya",
    handle: "@solo_ananya",
    avatar: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=60&h=60&fit=crop&crop=face",
    quote: "As a solo female traveler, the safety features gave me confidence. Found amazing travel sisters! 👯‍♀️",
    likes: 312,
    comments: 67,
  },
];

export default function HomePage() {
  const [budget, setBudget] = useState(10000);
  const [companions, setCompanions] = useState([]);
  const [loadingCompanions, setLoadingCompanions] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE}/api/get-all-users?page=1&limit=3`)
      .then(async (res) => {
        const text = await res.text();
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return JSON.parse(text);
      })
      .then((data) => {
        if (active && data?.success && Array.isArray(data.users)) {
          setCompanions(data.users.slice(0, 3));
        }
      })
      .catch(() => {
        if (active) setCompanions([]);
      })
      .finally(() => {
        if (active) setLoadingCompanions(false);
      });

    return () => {
      active = false;
    };
  }, []);
  
useEffect(() => {
  document.title = "TravelBuddy — Find Your Travel Tribe";
}, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/api/rooms`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        const text = await res.text();
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return JSON.parse(text);
      })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.rooms)
          ? data.rooms
          : Array.isArray(data)
            ? data
            : [];
        setRooms(list.slice(0, 3));
      })
      .catch(() => {
        if (active) setRooms([]);
      })
      .finally(() => {
        if (active) setLoadingRooms(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // scroll karne par sections upar aate hain
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.05 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const displayRooms = rooms.length > 0 ? rooms : EXAMPLE_ROOMS;

  return (
    <div className="home-page">
      {/* Hero */}
      <section id="home" className="home-hero">
        <div className="home-container home-hero-grid">
          <div>
            <h1 className="home-hero-title">
              Bunk the Ordinary. <br />
              Travel Together.
            </h1>
            <p className="home-hero-subtitle">
              Find your travel tribe, plan trips, and make memories — with TravelBuddy.
            </p>
            <div className="home-hero-actions">
              <Link to="/find-companion" className="home-btn home-btn-primary">
                Find a Companion
              </Link>
              <Link to="/trip-planner" className="home-btn home-btn-secondary">
                ✨ Plan a Trip with AI
              </Link>
            </div>
          </div>

          <div className="home-floating-icons" aria-hidden="true">
            <i className="fas fa-plane" />
            <i className="fas fa-map" />
            <i className="fas fa-suitcase-rolling" />
            <i className="fas fa-camera" />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="home-section">
        <div className="home-container reveal">
          <h2 className="home-section-title">How It Works</h2>
          <div className="home-grid-3">
            {HOW_IT_WORKS.map((item) => (
              <div className="home-card" key={item.title}>
                <div className={`home-icon-circle home-icon-${item.variant}`} aria-hidden="true">
                  <i className={`fas ${item.icon}`} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>



    {/* AI Trip Planner Promo */}
      <section className="home-promo" id="ai-planner">
        <div className="home-container reveal">
          <div className="home-promo-card home-promo-ai">
            <div>
              <h2>✨ Plan your trip with AI — in your budget</h2>
              <p>
                Tell us where, how many days and how much you can spend. Get a
                day-by-day plan with real places, food and stays, with the cost
                added up for you.
              </p>
              <Link className="home-promo-btn" to="/trip-planner">
                Try the AI Trip Planner
              </Link>
            </div>
            <ul className="home-promo-side">
              <li>📍 Real places, not made-up ones</li>
              <li>💰 Budget checked in rupees</li>
              <li>🍽️ Food, stays and sights per day</li>
              <li>🔁 &ldquo;Make day 2 cheaper&rdquo; — refine in one line</li>
            </ul>
          </div>
        </div>
      </section>



      {/* Featured Companions */}
      <section id="find-companion" className="home-section">
        <div className="home-container reveal">
          <h2 className="home-section-title">Meet Your Next Travel Buddy</h2>
          <div className="home-grid-3" aria-live="polite">
            {loadingCompanions ? (
              <div className="home-card">
                <p>Loading travellers…</p>
              </div>
            ) : companions.length > 0 ? (
              companions.map((u, idx) => {
                const fullName =
                  `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Traveller";
                const avatarSrc =
                  u.img || u.avatar || u.photo || u.profilePic || DEFAULT_AVATAR;

                return (
                  <div className="home-card" key={u._id || u.email || idx}>
                    <img
                      src={avatarSrc}
                      alt={`${fullName}'s profile`}
                      className="home-companion-avatar"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_AVATAR;
                      }}
                    />
                    <h3>{fullName}</h3>
                    <p>
                      {u.trips?.[0]?.destination || u.college || "Ready to explore"}
                    </p>
                    <Link
                      to={`/companion-profile?email=${encodeURIComponent(u.email || "")}`}
                      className="home-btn home-btn-outline"
                    >
                      View Profile
                    </Link>
                  </div>
                );
              })
            ) : (
              <div className="home-card">
                <p>Discover fellow travellers planning trips near you.</p>
              </div>
            )}
          </div>
          <div className="home-center-cta">
            <Link className="home-btn home-btn-primary" to="/find-companion">
              Find more travel buddies
            </Link>
          </div>
        </div>
      </section>



      {/* Group Trip Rooms */}
      <section id="trip-rooms" className="home-section home-section-alt">
        <div className="home-container reveal">
          <h2 className="home-section-title">Group Trip Rooms</h2>
          <p className="home-section-subtitle">
            Plan trips with 3+ travellers in a shared room — chat together, ask
            the <strong>@ai</strong> helper, and split expenses without messy
            spreadsheets.
          </p>

          <div className="home-grid-3" aria-live="polite">
            {loadingRooms ? (
              <div className="home-card">
                <p>Loading trip rooms…</p>
              </div>
            ) : (
              displayRooms.map((room, idx) => {
                const id = room._id || room.id || "";
                const isExample = Boolean(room.example);
                return (
                  <div className="home-card" key={id || idx}>
                    <span className="home-room-badge">
                      {isExample ? "Example Room" : "Active Room"}
                    </span>
                    <h3>{room.name || "Untitled Trip Room"}</h3>
                    <p className="home-room-meta">
                      📍 {room.destination || "Flexible destination"} ·{" "}
                      {room.memberCount ?? room.members?.length ?? 1} travellers
                    </p>
                    {isExample && (
                      <p className="home-room-example">{room.example}</p>
                    )}
                    <div className="home-room-actions">
                      {isExample ? (
                        <Link
                          to="/trip-rooms"
                          className="home-btn home-btn-outline"
                        >
                          Create Like This
                        </Link>
                      ) : (
                        <>
                          <Link
                            to={`/room?id=${encodeURIComponent(id)}`}
                            className="home-btn home-btn-outline"
                          >
                            Open Room
                          </Link>
                          <Link
                            to={`/expenses?id=${encodeURIComponent(id)}`}
                            className="home-btn home-btn-primary"
                          >
                            Expenses
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="home-center-cta">
            <Link className="home-btn home-btn-primary" to="/trip-rooms">
              Browse all trip rooms
            </Link>
          </div>
        </div>
      </section>


  

      {/* Local Services */}
      <section id="local-collab" className="home-section home-section-alt">
        <div className="home-container reveal">
          <h2 className="home-section-title">Available Services</h2>
          <p className="home-section-subtitle">
            Support and connect with trusted local service providers.
          </p>
          <div className="home-grid-3">
            <div className="home-card">
              <img src="/photos%206.49.47%20PM/img3.jpg" alt="City Cab Service" className="home-service-img" />
              <h3>City Cab Service</h3>
              <p>Reliable and fast cab service to reach your destinations.</p>
              <Link to="/cab" className="home-btn home-btn-outline">Book Now</Link>
            </div>
            <div className="home-card">
              <img src="/photos%206.49.47%20PM/img5.jpg" alt="Local Guide" className="home-service-img" />
              <h3>Local Guide</h3>
              <p>Experienced guides to explore hidden gems safely.</p>
              <Link to="/guides" className="home-btn home-btn-outline">Book Now</Link>
            </div>
            <div className="home-card">
              <img src="/photos%206.49.47%20PM/img8.jpg" alt="Travel Essentials Delivery" className="home-service-img" />
              <h3>Travel Essentials Delivery</h3>
              <p>Get snacks, water, and essentials delivered to you promptly.</p>
              <Link to="/essentials" className="home-btn home-btn-outline">Order Now</Link>
            </div>
          </div>
        </div>
      </section>


      {/* Explore by Budget */}
      <section className="home-section home-section-alt">
        <div className="home-container reveal">
          <h2 className="home-section-title">Where can you go with your budget?</h2>

          <p className="home-section-subtitle">
            Approximate cost per person. Real prices change with season, city and
            booking date.
          </p>

          <div className="home-budget-slider">
            <input
              type="range"
              min={0}
              max={BUDGET_STEPS.length - 1}
              step={1}
              value={BUDGET_STEPS.indexOf(budget)}
              onChange={(e) => setBudget(BUDGET_STEPS[Number(e.target.value)])}
              aria-label="Budget per person"
              aria-valuetext={rupees(budget)}
              className="home-slider"
            />
            <div className="home-budget-display">
              <span>₹</span>
              <span>{budget.toLocaleString("en-IN")}</span>
            </div>
          </div>
<div className="home-destinations-grid">
  {DESTINATIONS.filter((d) => budget >= d.min)
    .reverse()
    .slice(0, 6)
    .map((d) => (
      <div className="home-dest-card" key={d.name}>
        <img
          src={d.img}
          alt={d.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PHOTO_FALLBACK;
          }}
        />
        <div className="home-dest-info">
          <h3>{d.name}</h3>
          <p className="home-price">
            {rupees(d.min)} - {rupees(d.max)}
          </p>
          <small>{d.note}</small>
        </div>
      </div>
    ))}
</div>


        </div>
      </section>

      {/* Testimonials */}
      <section className="home-section">
        <div className="home-container reveal">
          <h2 className="home-section-title">Sample Traveller Stories</h2>
          <p className="home-section-subtitle">Examples of how travellers could use TravelBuddy.</p>
          <div className="home-grid-3">
            {TESTIMONIALS.map((t) => (
              <div className="home-card home-testimonial" key={t.handle}>
                <div className="home-testimonial-header">
                  <img src={t.avatar} alt={t.name} />
                  <div>
                    <h4>{t.name}</h4>
                    <span>{t.handle}</span>
                  </div>
                </div>
                <p>{t.quote}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section className="home-section home-section-alt">
        <div className="home-container reveal">
          <h2 className="home-section-title">Your Safety is Our Priority</h2>
          <div className="home-grid-3">
            {SAFETY_FEATURES.map((item) => (
              <div className="home-card" key={item.title}>
                <div className={`home-icon-circle home-icon-${item.variant}`} aria-hidden="true">
                  <i className={`fas ${item.icon}`} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>

          <div className="home-promo-card home-promo-sos" id="live-safety">
            <div>
              <h2>🏔️ Going camping or trekking? Share your live location</h2>
              <p>
                Send your friends and family a private live-location link, hold the
                SOS button in an emergency, and set a check-in timer — if you
                don&apos;t check in, they are alerted automatically.
              </p>
              <Link className="home-promo-btn" to="/safety">
                Open Trip Safety
              </Link>
            </div>
            <ul className="home-promo-side">
              <li>📡 Live location link for people you trust</li>
              <li>🚨 Hold-to-send SOS with one-tap 112 call</li>
              <li>⏱️ Missed check-in alerts</li>
              <li>📵 Works with weak signal: SMS fallback</li>
            </ul>
          </div>
        </div>
      </section>

      {/* App CTA */}
      <section className="home-app-cta">
        <div className="home-container home-cta-content reveal">
          <div className="home-cta-text">
            <h2 className="home-section-title home-white">
              🌎 Take <span>TravelBuddy</span> Everywhere
            </h2>
            <p className="home-section-subtitle home-white">
              Experience travel planning on the go! Download the app for{" "}
              <b>Android</b> and <b>iOS</b> — coming soon!
            </p>
            <div className="home-app-buttons">
              <a href="#home" className="home-app-btn">
                <i className="fab fa-google-play" />
                <div>
                  <small>Coming Soon on</small>
                  <strong>Google Play</strong>
                </div>
              </a>
              <a href="#home" className="home-app-btn">
                <i className="fab fa-apple" />
                <div>
                  <small>Coming Soon on</small>
                  <strong>App Store</strong>
                </div>
              </a>
            </div>
          </div>
          <div className="home-cta-image">
            <img
              src="/photos%206.49.47%20PM/ChatGPT%20Image%20Nov%208,%202025,%2002_48_57%20PM.png"
              alt="Travel on Phone"
            />
          </div>
        </div>
      </section>

      <FloatingChatbot />
    </div>
  );
}