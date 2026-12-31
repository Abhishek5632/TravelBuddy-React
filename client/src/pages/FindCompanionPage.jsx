import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/FindCompanion.css";

const DEFAULT_IMG = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";
const PAGE_SIZE = 24;
const CACHE_KEY = "tb_companions_p1";

function readCachedUsers() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    return Array.isArray(cached?.users) ? cached.users : [];
  } catch {
    return [];
  }
}

export default function FindCompanionPage() {
  const navigate = useNavigate();

  const [tripDate, setTripDate] = useState("");
  const [destination, setDestination] = useState("");
  const [womenOnly, setWomenOnly] = useState(false);

  const [companions, setCompanions] = useState(() => readCachedUsers());
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (!storedUser) {
      alert("Please log in first.");
      navigate("/signin");
    }
  }, [navigate]);

  const loadPage = useCallback(async (pageNum, isWomenOnly) => {
    const params = new URLSearchParams({
      page: String(pageNum),
      limit: String(PAGE_SIZE),
    });
    if (isWomenOnly) params.set("gender", "female");

    const res = await fetch(`/api/get-all-users?${params.toString()}`);
    const data = await res.json();
    if (!data?.success) throw new Error("bad response");
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    const hadCache = readCachedUsers().length > 0;

    async function fetchInitial() {
      setPage(1);
      setStatusMessage("");
      if (!hadCache) setLoading(true);

      try {
        const data = await loadPage(1, womenOnly);
        if (!active) return;

        const users = Array.isArray(data.users) ? data.users : [];
        setCompanions(users);
        setHasMore(Boolean(data.hasMore));

        if (!womenOnly && users.length > 0) {
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
          } catch {
            // ignore storage quota errors
          }
        }

        if (users.length === 0) {
          setStatusMessage("No travelers found 😔");
        }
      } catch {
        if (!active) return;
        if (!hadCache) {
          setCompanions([]);
          setStatusMessage(
            "Unable to connect to server. If the site was idle, wait ~30 seconds and refresh."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [loadPage, womenOnly]);

  async function handleLoadMore() {
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const data = await loadPage(nextPage, womenOnly);
      const nextUsers = Array.isArray(data.users) ? data.users : [];
      setCompanions((prev) => [...prev, ...nextUsers]);
      setPage(nextPage);
      setHasMore(Boolean(data.hasMore));
    } catch {
      alert("Could not load more. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleSearch() {
    const trimmedDest = destination.trim();
    if (!tripDate || !trimmedDest) {
      alert("Please enter both fields.");
      return;
    }

    setLoading(true);
    setHasMore(false);
    setStatusMessage("");

    try {
      const res = await fetch("/api/find-users-by-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: tripDate, destination: trimmedDest }),
      });
      const data = await res.json();
      const users = Array.isArray(data.users) ? data.users : [];

      if (data?.success && users.length > 0) {
        setCompanions(users);
      } else {
        setCompanions([]);
        setStatusMessage("No travelers found 😔");
      }
    } catch {
      setCompanions([]);
      setStatusMessage("Error reaching server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fc-page">
      <PageHero
        title="Find Your Travel Companion"
        subtitle="Connect with fellow travelers and make your journeys memorable!"
        icons={[]}
      />

      <section className="fc-search-section">
        <div className="fc-search-box">
          <label htmlFor="fc-trip-date">Date:</label>
          <input
            id="fc-trip-date"
            type="date"
            value={tripDate}
            onChange={(e) => setTripDate(e.target.value)}
          />

          <label htmlFor="fc-destination">Destination:</label>
          <input
            id="fc-destination"
            type="text"
            placeholder="e.g. Jaipur, Goa"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />

          <button type="button" onClick={handleSearch}>
            Search
          </button>

          <label className="fc-women-filter" htmlFor="fc-women-only">
            <input
              id="fc-women-only"
              type="checkbox"
              checked={womenOnly}
              onChange={(e) => setWomenOnly(e.target.checked)}
            />{" "}
            🌸 Women travellers only
          </label>
        </div>
      </section>

      {statusMessage && !loading && (
        <p className="fc-status-message">{statusMessage}</p>
      )}

      <div className="fc-results-container">
        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div className="fc-card fc-skeleton" key={idx} />
          ))
        ) : (
          companions.map((u, idx) => {
            const trip = u.trips?.[0] || { date: "N/A", destination: "Not Added" };
            const profilePath = `/companion-profile?email=${encodeURIComponent(u.email || "")}`;
            const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Traveller";

            return (
              <div className="fc-card" key={u._id || u.email || idx}>
                <img
                  className="fc-profile-pic"
                  src={u.img || DEFAULT_IMG}
                  width={90}
                  height={90}
                  loading="lazy"
                  decoding="async"
                  alt={fullName}
                />
                <h2>{fullName}</h2>
                <p>
                  <b>College:</b> {u.college || "Not shared"}
                </p>
                <p>
                  <b>Date:</b> {trip.date}
                </p>
                <p>
                  <b>Destination:</b> {trip.destination}
                </p>
                <Link className="fc-action-btn" to={profilePath}>
                  View Profile
                </Link>
                <Link className="fc-action-btn" to={profilePath}>
                  Connect
                </Link>
              </div>
            );
          })
        )}
      </div>

      {hasMore && !loading && (
        <button
          id="fc-load-more"
          type="button"
          disabled={loadingMore}
          onClick={handleLoadMore}
        >
          {loadingMore ? "Loading..." : "Load more travellers"}
        </button>
      )}
    </div>
  );
}
