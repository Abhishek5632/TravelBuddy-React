import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/Profile.css";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";

const BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function ProfilePage({ onLogout }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(() => readStoredUser());
  const [requests, setRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyEmail, setBusyEmail] = useState("");

  const clearAuthAndRedirect = useCallback(
    (message) => {
      if (message) alert(message);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("storage"));
      navigate("/signin");
    },
    [navigate]
  );

  const handleLogout = useCallback(async () => {
    const token = localStorage.getItem("token");
    try {
      if (token) {
        await fetch(`${BASE_URL}/api/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      if (onLogout) {
        onLogout();
      } else {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.dispatchEvent(new Event("storage"));
        navigate("/");
      }
    }
  }, [navigate, onLogout]);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem("token");
    const storedUser = readStoredUser();

    if (!token || !storedUser) {
      clearAuthAndRedirect("Please login first.");
      return;
    }

    setLoading(true);
    try {
      const profileRes = await fetch(
        `${BASE_URL}/api/user-profile?email=${encodeURIComponent(storedUser.email || "")}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const profileData = await profileRes.json();

      if (profileRes.status === 401 || profileRes.status === 403) {
        clearAuthAndRedirect(profileData.message || "Session expired. Please login again.");
        return;
      }

      if (!profileData.success) {
        alert(profileData.message || "Unable to load profile.");
        return;
      }

      const u = profileData.user || {};
      const mergedUser = { ...storedUser, ...u };
      setProfile(mergedUser);
      localStorage.setItem("user", JSON.stringify(mergedUser));

      const requestsRes = await fetch(`${BASE_URL}/api/requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const requestsData = await requestsRes.json();

      if (requestsRes.status === 401 || requestsRes.status === 403) {
        clearAuthAndRedirect(requestsData.message || "Session expired. Please login again.");
        return;
      }

      if (requestsData.success) {
        const incoming = Array.isArray(requestsData.requests)
          ? requestsData.requests.filter((r) => r.status !== "reject")
          : [];
        setRequests(incoming);

        const nextConnections = Array.isArray(requestsData.connections)
          ? requestsData.connections
          : Array.isArray(mergedUser.connections)
            ? mergedUser.connections
            : [];
        setConnections(nextConnections);
      } else {
        setRequests([]);
        setConnections(Array.isArray(mergedUser.connections) ? mergedUser.connections : []);
      }
    } catch (error) {
      console.error("Load profile error:", error);
      alert("Unable to load profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [clearAuthAndRedirect]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleRespondRequest(fromEmail, action) {
    const token = localStorage.getItem("token");
    if (!token) {
      clearAuthAndRedirect("Please login again.");
      return;
    }

    setBusyEmail(fromEmail);
    try {
      const res = await fetch(`${BASE_URL}/api/respond-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fromEmail, action }),
      });
      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        clearAuthAndRedirect(data.message || "Session expired. Please login again.");
        return;
      }

      if (!data.success) {
        alert(data.message || "Unable to respond to request.");
        return;
      }

      await loadProfile();
    } catch (error) {
      console.error("Respond request error:", error);
      alert("Unable to process request. Please try again.");
    } finally {
      setBusyEmail("");
    }
  }

  const trips = Array.isArray(profile?.trips) ? profile.trips : [];
  const blogs = Array.isArray(profile?.blogs) ? profile.blogs : [];
  const fullName = `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() || "Loading...";

  return (
    <div className="tb-profile-page">
      <PageHero
        title="Your Profile"
        subtitle="Everything about your travel journey in one place"
        icons={[]}
      />

      <section className="tb-profile-content">
        <div className="tb-profile-card">
          <img
            src={profile?.img || DEFAULT_AVATAR}
            alt={fullName}
            className="tb-profile-avatar"
          />
          <h2>{fullName}</h2>
          <p>{profile?.email || ""}</p>
          <p>College: {profile?.college || "N/A"}</p>
          <p>{profile?.bio || "Traveller"}</p>

          <hr className="tb-divider" />

          <div className="tb-profile-section">
            <h3>Your Travel Stats</h3>
            <div className="tb-stats-grid">
              <div className="tb-stat-card">
                <h4>Total Trips</h4>
                <p>{trips.length}</p>
              </div>
              <div className="tb-stat-card">
                <h4>Total Distance</h4>
                <p>{profile?.totalDistance || 0} km</p>
              </div>
              <div className="tb-stat-card">
                <h4>Rating</h4>
                <p>{profile?.rating || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="tb-profile-section">
            <h3>Your Trips</h3>
            <div className="tb-cards-grid">
              {loading && trips.length === 0 ? (
                <div className="tb-card">
                  <p>Loading...</p>
                </div>
              ) : trips.length > 0 ? (
                trips.slice(0, 3).map((trip, idx) => (
                  <div className="tb-card" key={trip._id || idx}>
                    <h4>{trip.destination || "Unknown destination"}</h4>
                    <p>{trip.date || "Date not available"}</p>
                  </div>
                ))
              ) : (
                <div className="tb-card">
                  <p>No trips yet.</p>
                </div>
              )}
            </div>
            <Link className="tb-view-btn" to="/trips">
              View All Trips
            </Link>
          </div>

          <div className="tb-profile-section">
            <h3>Your Blogs</h3>
            <div className="tb-cards-grid">
              {blogs.length > 0 ? (
                blogs.slice(0, 3).map((blog, idx) => (
                  <div className="tb-card" key={blog._id || idx}>
                    <h4>{blog.title || "Untitled"}</h4>
                    <p>{(blog.content || "").slice(0, 60)}...</p>
                  </div>
                ))
              ) : (
                <div className="tb-card">
                  <p>No blogs yet.</p>
                </div>
              )}
            </div>
            <Link className="tb-view-btn" to="/my-blogs">
              View All Blogs
            </Link>
          </div>

          <div className="tb-profile-section">
            <h3>Requests</h3>
            <div className="tb-cards-grid">
              {loading && requests.length === 0 ? (
                <div className="tb-card">
                  <p>Loading...</p>
                </div>
              ) : requests.length === 0 ? (
                <div className="tb-card">
                  <p>No Pending Requests</p>
                </div>
              ) : (
                requests.map((req, idx) => (
                  <div className="tb-card" key={req._id || req.fromEmail || idx}>
                    <p>
                      <strong>{req.fromEmail}</strong>
                    </p>
                    <p>Status: {req.status}</p>
                    {req.status === "pending" && (
                      <div className="tb-card-actions">
                        <button
                          type="button"
                          className="tb-view-btn"
                          disabled={busyEmail === req.fromEmail}
                          onClick={() => handleRespondRequest(req.fromEmail, "accept")}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="tb-view-btn tb-reject-btn"
                          disabled={busyEmail === req.fromEmail}
                          onClick={() => handleRespondRequest(req.fromEmail, "reject")}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="tb-profile-section">
            <h3>Connections</h3>
            <div className="tb-cards-grid">
              {loading && connections.length === 0 ? (
                <div className="tb-card">
                  <p>Loading...</p>
                </div>
              ) : connections.length > 0 ? (
                connections.map((email) => (
                  <div className="tb-card" key={email}>
                    <p>{email}</p>
                    <div className="tb-card-actions">
                      <Link
                        className="tb-view-btn"
                        to={`/chat?to=${encodeURIComponent(email)}`}
                      >
                        Chat
                      </Link>
                      <Link
                        className="tb-view-btn"
                        to={`/companion-profile?email=${encodeURIComponent(email)}`}
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="tb-card">
                  <p>No connections.</p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className="tb-profile-btn"
            onClick={() => navigate("/edit-profile")}
          >
            Edit Profile
          </button>
          <button
            type="button"
            className="tb-profile-btn tb-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}
