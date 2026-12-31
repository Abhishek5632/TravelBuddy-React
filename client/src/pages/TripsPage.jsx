import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import "../styles/Trips.css";

const TRAVEL_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=60",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=60",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=60",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=60",
  "https://images.unsplash.com/photo-1519817914152-22f90e8a8c32?auto=format&fit=crop&w=1000&q=60",
];

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    const user = readStoredUser();

    if (!user?.email) {
      setErrorMsg("Please log in to view your trips.");
      setLoading(false);
      return;
    }

    fetch(`/api/user-trips/${encodeURIComponent(user.email)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.success && Array.isArray(data.trips)) {
          setTrips([...data.trips].reverse());
        } else {
          setTrips([]);
        }
      })
      .catch((err) => {
        console.error("Error fetching trips:", err);
        if (active) {
          setErrorMsg("Error loading trips. Please try again later.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="tb-trips-page">
      <PageHero
        title="My Trips"
        subtitle="All your travel adventures in one place 🌍"
        icons={[]}
      />

      <section className="tb-trips-content">
        {loading && <div className="tb-trips-loader">Loading your trips...</div>}

        {!loading && errorMsg && (
          <div className="tb-trips-error">{errorMsg}</div>
        )}

        {!loading && !errorMsg && trips.length === 0 && (
          <div className="tb-trips-empty">
            No trips found. Start your first journey today!
          </div>
        )}

        {!loading && !errorMsg && trips.length > 0 && (
          <div className="tb-trips-grid">
            {trips.map((trip, index) => {
              const imgUrl = TRAVEL_IMAGES[index % TRAVEL_IMAGES.length];
              const description = trip.description
                ? `${trip.description.slice(0, 100)}...`
                : "No description available.";

              return (
                <article className="tb-trip-card" key={trip._id || index}>
                  <img src={imgUrl} alt={trip.destination || "Trip image"} />
                  <div className="tb-trip-content">
                    <h3>{trip.destination || "Unknown Destination"}</h3>
                    <p>
                      <strong>Date:</strong> {trip.date || "N/A"}
                    </p>
                    <p>
                      <strong>College:</strong> {trip.college || "N/A"}
                    </p>
                    <p>
                      <strong>Distance:</strong> {trip.distance || "—"} km
                    </p>
                    <p>{description}</p>
                    <span>Trip #{index + 1}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="tb-trips-footer-cta">
          <Link to="/profile" className="tb-trips-back-btn">
            ← Back to Profile
          </Link>
        </div>
      </section>
    </div>
  );
}
