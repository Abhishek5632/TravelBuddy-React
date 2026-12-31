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

const DESTINATIONS = [
  { name: "Rishikesh", price: "₹1,500-₹3,000", min: 1000, max: 3000, img: "https://picsum.photos/seed/rishikesh/400/300" },
  { name: "Hampi", price: "₹2,200-₹3,000", min: 2000, max: 3000, img: "https://picsum.photos/seed/hampi/400/300" },
  { name: "Jaipur", price: "₹3,500-₹5,500", min: 3000, max: 6000, img: "https://picsum.photos/seed/jaipur/400/300" },
  { name: "Varanasi", price: "₹3,000-₹6,000", min: 3000, max: 6000, img: "https://picsum.photos/seed/varanasi/400/300" },
  { name: "Goa", price: "₹6,000-₹9,000", min: 6000, max: 9000, img: "https://picsum.photos/seed/goa/400/300" },
  { name: "Kasol", price: "₹6,500-₹9,000", min: 6000, max: 9000, img: "https://picsum.photos/seed/kasol/400/300" },
  { name: "Manali", price: "₹9,000-₹12,000", min: 9000, max: 12000, img: "https://picsum.photos/seed/manali/400/300" },
  { name: "Leh-Ladakh", price: "₹12,000-₹15,000", min: 12000, max: 15000, img: "https://picsum.photos/seed/ladakh/400/300" },
  { name: "Sikkim", price: "₹15,000-₹18,000", min: 15000, max: 18000, img: "https://picsum.photos/seed/sikkim/400/300" },
  { name: "Bali", price: "₹18,000-₹21,000", min: 18000, max: 21000, img: "https://picsum.photos/seed/bali/400/300" },
  { name: "Dubai", price: "₹21,000-₹24,000", min: 21000, max: 24000, img: "https://picsum.photos/seed/dubai/400/300" },
  { name: "Thailand", price: "₹25,000-₹30,000", min: 24000, max: 30000, img: "https://picsum.photos/seed/thailand/400/300" },
  { name: "Lakshadweep", price: "₹30,000-₹45,000", min: 30000, max: 50000, img: "https://picsum.photos/seed/lakshadweep/400/300" },
  { name: "Kashmir Luxury", price: "₹32,000-₹48,000", min: 30000, max: 50000, img: "https://picsum.photos/seed/kashmir/400/300" },
  { name: "Maldives", price: "₹35,000-₹50,000", min: 35000, max: 50000, img: "https://picsum.photos/seed/maldives/400/300" },
  { name: "Australia", price: "₹47,000-₹50,000", min: 40000, max: 50000, img: "https://picsum.photos/seed/australia/400/300" },
];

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
    title: "Verified Profiles",
    description: "All users go through our verification process with ID and phone number",
    icon: "fa-shield-halved",
    variant: "coral",
  },
  {
    title: "Zone Alerts",
    description: "Real-time alerts about unsafe areas and travel warnings",
    icon: "fa-triangle-exclamation",
    variant: "coral",
  },
  {
    title: "Secure Chat",
    description: "End-to-end encrypted chat with your travel companions",
    icon: "fa-lock",
    variant: "coral",
  },
];

const TESTIMONIALS = [
  {
    name: "Kavya",
    handle: "@kavya_wanderlust",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face",
    quote: "Met my roommate on TravelBunk! Now we're planning our Europe backpacking trip together 🎒✈️",
    likes: 234,
    comments: 45,
  },
  {
    name: "Rohit",
    handle: "@rohit_explores",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face",
    quote: "Budget Goa trip with strangers turned friends ❤️ TravelBunk made it happen! Already planning the next one",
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
  const [budget, setBudget] = useState(3000);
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
              Find your travel tribe, plan trips, and make memories — with TravelBunk.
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
            <i className="fas fa-backpack" />
            <i className="fas fa-camera" />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="home-section">
        <div className="home-container">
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
        <div className="home-container">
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
        <div className="home-container">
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
        <div className="home-container">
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
        <div className="home-container">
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
        <div className="home-container">
          <h2 className="home-section-title">Where can you go with your budget?</h2>

          <div className="home-budget-slider">
            <input
              type="range"
              min={1000}
              max={50000}
              step={500}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="home-slider"
            />
            <div className="home-budget-display">
              <span>₹</span>
              <span>{budget.toLocaleString()}</span>
            </div>
          </div>

          <div className="home-destinations-grid">
            {DESTINATIONS.filter((d) => budget >= d.min).map((d) => (
              <div className="home-dest-card" key={d.name}>
                <img src={d.img} alt={d.name} />
                <div className="home-dest-info">
                  <h3>{d.name}</h3>
                  <p className="home-price">{d.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="home-section">
        <div className="home-container">
          <h2 className="home-section-title">What Our Travel Tribe Says</h2>
          <div className="home-rating-banner">
            <span className="home-stars">★★★★★</span>
            <span>4.8⭐ from 5,000+ users</span>
          </div>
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
                <div className="home-social-stats">
                  <span><i className="fas fa-heart" /> {t.likes}</span>
                  <span><i className="fas fa-comment" /> {t.comments}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section className="home-section home-section-alt">
        <div className="home-container">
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
        <div className="home-container home-cta-content">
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
