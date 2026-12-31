import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/TripRooms.css";

export default function TripRoomsPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [canCreateWomenOnly, setCanCreateWomenOnly] = useState(false);
  const [note, setNote] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [joiningId, setJoiningId] = useState("");

  const [form, setForm] = useState({
    name: "",
    destination: "",
    startDate: "",
    maxMembers: 6,
    description: "",
    womenOnly: false,
    aiEnabled: true,
  });

  const api = useCallback(
    async (path, opt = {}) => {
      const r = await fetch("/api" + path, {
        ...opt,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
      });
      if (r.status === 401 || r.status === 403) {
        const j = await r.clone().json().catch(() => ({}));
        if (/token|session|authentication/i.test(j.message || "")) {
          localStorage.removeItem("token");
          navigate("/signin", { replace: true });
        }
      }
      return r.json();
    },
    [navigate, token]
  );

  const say = useCallback((text, bad = false) => {
    setNote(text || "");
    setIsError(Boolean(bad));
  }, []);

  const load = useCallback(
    async (searchText = query, onlyMine = mine) => {
      if (!token) return;
      say("");
      try {
        const d = await api(
          `/rooms?q=${encodeURIComponent(searchText.trim())}${onlyMine ? "&mine=1" : ""}`
        );
        if (!d || !d.success) {
          say((d && d.message) || "Could not load rooms.", true);
          return;
        }
        setCanCreateWomenOnly(Boolean(d.canCreateWomenOnly));
        setRooms(Array.isArray(d.rooms) ? d.rooms : []);
      } catch {
        say("Could not load rooms.", true);
      } finally {
        setLoading(false);
      }
    },
    [api, mine, query, say, token]
  );

  useEffect(() => {
    if (!token) {
      alert("Please login to use Trip Rooms");
      navigate("/signin", { replace: true });
      return;
    }
    load("", false);
    const timer = setInterval(() => {
      load(query, mine);
    }, 20000);
    return () => clearInterval(timer);
  }, [load, mine, navigate, query, token]);

  useEffect(() => {
    if (!token) return;
    const t = setTimeout(() => {
      load(query, mine);
    }, 300);
    return () => clearTimeout(t);
  }, [query, mine, load, token]);

  async function handleJoin(id) {
    if (!id || joiningId) return;
    setJoiningId(id);
    try {
      const d = await api(`/rooms/${id}/join`, { method: "POST", body: "{}" });
      if (d.success && d.status === "member") {
        navigate(`/room?id=${encodeURIComponent(id)}`);
        return;
      }
      if (d.success) {
        say(
          "Request sent. The room owner will accept or decline it — check back here for the result."
        );
        load(query, mine);
      } else {
        say(d.message || "Could not send request.", true);
        load(query, mine);
      }
    } finally {
      setJoiningId("");
    }
  }

  async function handleCreate() {
    setSaving(true);
    try {
      const d = await api("/rooms", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          destination: form.destination,
          startDate: form.startDate,
          maxMembers: Number(form.maxMembers),
          description: form.description,
          womenOnly: form.womenOnly,
          aiEnabled: form.aiEnabled,
        }),
      });
      if (d.success && d.room?.id) {
        navigate(`/room?id=${encodeURIComponent(d.room.id)}`);
      } else {
        say(d.message || "Could not create room.", true);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="tr-page">
      <PageHero
        title="Trip Rooms"
        subtitle="Plan a trip with 3 or more travellers and chat together in one group."
        icons={["🏕️", "🧭", "✈️", "👥"]}
      />

      <div className="tr-wrap">
        <div className="tr-bar">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destination e.g. Manali"
          />
          <div className="tr-tabs">
            <button
              type="button"
              className={`tr-tab ${!mine ? "on" : ""}`}
              onClick={() => setMine(false)}
            >
              All rooms
            </button>
            <button
              type="button"
              className={`tr-tab ${mine ? "on" : ""}`}
              onClick={() => setMine(true)}
            >
              My rooms
            </button>
          </div>
          <button
            type="button"
            className="tr-btn"
            onClick={() => setShowForm((v) => !v)}
          >
            + Create room
          </button>
        </div>

        {showForm && (
          <div className="tr-panel">
            <b>New trip room</b>
            <label>Room name</label>
            <input
              maxLength={60}
              placeholder="Kasol weekend gang"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <div className="tr-two">
              <div>
                <label>Destination</label>
                <input
                  maxLength={60}
                  placeholder="Kasol"
                  value={form.destination}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, destination: e.target.value }))
                  }
                />
              </div>
              <div>
                <label>Start date (optional)</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, startDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="tr-two">
              <div>
                <label>Group size (3-20)</label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={form.maxMembers}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, maxMembers: e.target.value }))
                  }
                />
              </div>
              <div />
            </div>
            <label>About the trip (optional)</label>
            <textarea
              rows={2}
              maxLength={300}
              placeholder="Budget, plan, vibe…"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
            {canCreateWomenOnly && (
              <label className="tr-chk">
                <input
                  type="checkbox"
                  checked={form.womenOnly}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, womenOnly: e.target.checked }))
                  }
                />
                Women only room (only verified women accounts can see and join)
              </label>
            )}
            <label className="tr-chk">
              <input
                type="checkbox"
                checked={form.aiEnabled}
                onChange={(e) =>
                  setForm((f) => ({ ...f, aiEnabled: e.target.checked }))
                }
              />
              🤖 Enable AI trip assistant (members can ask it in the chat with @ai — you can turn it off anytime)
            </label>
            <div className="tr-panel-actions">
              <button
                type="button"
                className="tr-btn"
                disabled={saving}
                onClick={handleCreate}
              >
                {saving ? "Creating..." : "Create room"}
              </button>
              <button
                type="button"
                className="tr-btn ghost"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {note && (
          <div className={`tr-note ${isError ? "err" : ""}`}>{note}</div>
        )}

        <div className="tr-grid">
          {loading ? (
            <div className="tr-empty">Loading rooms…</div>
          ) : rooms.length > 0 ? (
            rooms.map((r) => (
              <div className="tr-card" key={r.id}>
                <div>
                  <span className="tr-pill">
                    {r.memberCount}/{r.maxMembers} travellers
                  </span>{" "}
                  {r.womenOnly && (
                    <span className="tr-pill w">Women only</span>
                  )}{" "}
                  {r.aiEnabled && (
                    <span className="tr-pill">🤖 AI helper</span>
                  )}
                </div>
                <h3>{r.name}</h3>
                <div className="tr-meta">
                  📍 {r.destination}
                  {r.startDate ? ` · 🗓 ${r.startDate}` : ""}
                </div>
                {r.description && (
                  <div className="tr-meta">{r.description}</div>
                )}
                <div className="tr-meta">Created by {r.createdBy}</div>
                <div className="tr-row">
                  {r.isMember ? (
                    <Link
                      className="tr-btn"
                      to={`/room?id=${encodeURIComponent(r.id)}`}
                    >
                      Open chat
                      {r.isOwner && r.pendingCount
                        ? ` · ${r.pendingCount} request${r.pendingCount > 1 ? "s" : ""}`
                        : ""}
                    </Link>
                  ) : r.requestStatus === "pending" ? (
                    <button type="button" className="tr-btn" disabled>
                      ⏳ Request sent — waiting
                    </button>
                  ) : r.requestStatus === "rejected" ? (
                    <button type="button" className="tr-btn" disabled>
                      ❌ Request declined
                    </button>
                  ) : r.full ? (
                    <button type="button" className="tr-btn" disabled>
                      Room full
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="tr-btn"
                      disabled={joiningId === r.id}
                      onClick={() => handleJoin(r.id)}
                    >
                      Request to join
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="tr-empty">No rooms yet. Create the first one!</div>
          )}
        </div>
      </div>
    </div>
  );
}
