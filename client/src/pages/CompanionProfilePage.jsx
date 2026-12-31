import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PageHero from "../components/PageHero";
import "../styles/CompanionProfile.css";

const DEFAULT_IMG = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";
const BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

export default function CompanionProfilePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [companion, setCompanion] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | connected | pendingOut | pendingIn
  const [sending, setSending] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");

  // Read email from ?email=... or ?data={...}
  let compEmail = searchParams.get("email");
  const dataParam = searchParams.get("data");
  if (!compEmail && dataParam) {
    try {
      compEmail = JSON.parse(decodeURIComponent(dataParam)).email;
    } catch {
      compEmail = null;
    }
  }

  useEffect(() => {
    if (!compEmail) {
      navigate("/find-companion");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      navigate("/login");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.email) {
      setInfo("Login to send requests.");
    }

    const headers = { Authorization: `Bearer ${token}` };

    async function loadProfile() {
      try {
        const res = await fetch(
          `${BASE_URL}/api/user-profile?email=${encodeURIComponent(compEmail)}`,
          { headers }
        );
        const out = await res.json();
        setCompanion(out.user);
      } catch {
        setError("Failed to load profile.");
      }

      try {
        const cmp = String(compEmail).toLowerCase();
        const rr = await fetch(`${BASE_URL}/api/requests`, { headers });
        const rd = await rr.json();
        if (rd.success) {
          const connected = (rd.connections || []).some(
            (e) => String(e).toLowerCase() === cmp
          );
          const pendingOut = (rd.sentRequests || []).some(
            (r) =>
              String(r.toEmail).toLowerCase() === cmp && r.status === "pending"
          );
          const pendingIn = (rd.requests || []).some(
            (r) =>
              String(r.fromEmail).toLowerCase() === cmp && r.status === "pending"
          );

          if (connected) {
            setStatus("connected");
          } else if (pendingOut) {
            setStatus("pendingOut");
            setInfo("Request already sent — waiting for acceptance.");
          } else if (pendingIn) {
            setStatus("pendingIn");
          }
        }
      } catch {
        // Offline: leave button as is
      }
    }

    loadProfile();
  }, [compEmail, navigate]);

  async function handleSendRequest() {
    const token = localStorage.getItem("token");
    if (!token) {
      setInfo("Please login again.");
      setTimeout(() => navigate("/login"), 1000);
      return;
    }

    setSending(true);
    setInfo("Sending request...");

    try {
      const res = await fetch(`${BASE_URL}/api/send-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ toEmail: compEmail }),
      });

      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        setInfo(data.message || "Session expired. Please login again.");
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setTimeout(() => navigate("/login"), 1000);
        }
        setSending(false);
        return;
      }

      if (data.success) {
        setStatus("pendingOut");
        setInfo("Request sent! Waiting for acceptance.");
      } else {
        setInfo(data.message || "Unable to send request.");
      }
    } catch {
      setInfo("Unable to send request. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <>
      <PageHero
        title="Companion Profile"
        subtitle="View and connect with your travel buddy"
        icons={[]}
      />

      <section className="cp-content">
        <div className="cp-profile-card">
          {error && <p className="cp-small-muted">{error}</p>}

          <img src={companion?.img || DEFAULT_IMG} alt="Companion" />
          <h2>
            {companion
              ? `${companion.firstName} ${companion.lastName}`
              : "Loading..."}
          </h2>
          {companion?.email && <p>{companion.email}</p>}
          {companion && <p>College: {companion.college || "N/A"}</p>}
          {companion?.bio && <p>{companion.bio}</p>}
          <hr />

          <div className="cp-section">
            <h3>Travel Stats</h3>
            <div className="cp-stats-grid">
              <div className="cp-stat-card">
                <h4>Total Trips</h4>
                <p>{companion?.trips?.length || 0}</p>
              </div>
              <div className="cp-stat-card">
                <h4>Total Distance</h4>
                <p>{companion?.totalDistance || 0} km</p>
              </div>
              <div className="cp-stat-card">
                <h4>Rating</h4>
                <p>{companion?.rating || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="cp-request-section">
            {status === "connected" ? (
              <p className="cp-small-muted">
                You are already connected ✔ &nbsp;
                <Link
                  className="cp-btn"
                  to={`/chat?to=${encodeURIComponent(String(compEmail || "").toLowerCase())}`}
                >
                  💬 Chat
                </Link>
              </p>
            ) : status === "pendingIn" ? (
              <p className="cp-small-muted">
                This traveller has sent you a request — accept it from your{" "}
                <Link to="/profile">profile</Link>.
              </p>
            ) : (
              <>
                <button
                  className="cp-btn"
                  disabled={!user?.email || sending || status === "pendingOut"}
                  onClick={handleSendRequest}
                >
                  Send Connect Request
                </button>
                {info && <p className="cp-small-muted">{info}</p>}
              </>
            )}
          </div>

          <div className="cp-section">
            <h3>Trips</h3>
            <div className="cp-card">
              {companion?.trips?.length ? (
                companion.trips.map((t, idx) => (
                  <p key={`${t.destination}-${idx}`}>
                    <b>{t.destination}</b> — {t.date}
                  </p>
                ))
              ) : (
                <p>No trips added.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
