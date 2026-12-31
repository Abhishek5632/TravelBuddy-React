import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHero from "../components/PageHero";
import "../styles/TripPlanner.css";

const INTERESTS = [
  "food",
  "nature",
  "culture",
  "adventure",
  "nightlife",
  "shopping",
  "relaxation",
  "history",
  "photography",
];

const formatInr = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");

export default function TripPlannerPage() {
  const navigate = useNavigate();
  const resultRef = useRef(null);
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  const token = localStorage.getItem("token");

  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(15000);
  const [travelers, setTravelers] = useState(2);
  const [pace, setPace] = useState("balanced");
  const [diet, setDiet] = useState("");
  const [selectedInterests, setSelectedInterests] = useState([]);

  const [current, setCurrent] = useState(null); // { input, plan }
  const [activeDay, setActiveDay] = useState(0);
  const [refineText, setRefineText] = useState("");
  const [savedPlans, setSavedPlans] = useState([]);

  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);
  const [error, setError] = useState("");

  const api = useCallback(
    async (path, opts = {}) => {
      const res = await fetch(path, {
        ...opts,
        headers: {
          "Content-Type": "application/json",
          ...(opts.headers || {}),
          Authorization: "Bearer " + token,
        },
      });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        navigate("/signin");
        throw new Error("auth");
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        throw new Error(data.message || "Something went wrong");
      }
      return data;
    },
    [navigate, token]
  );

  const loadSaved = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api("/api/trip-plans");
      setSavedPlans(Array.isArray(data.plans) ? data.plans : []);
    } catch {
      // non-critical
    }
  }, [api, token]);

  useEffect(() => {
    if (!token) {
      alert("Please log in first.");
      navigate("/signin");
      return;
    }
    loadSaved();
  }, [loadSaved, navigate, token]);

  const activeDayData = useMemo(() => {
    return current?.plan?.days?.[activeDay] || null;
  }, [current, activeDay]);

  useEffect(() => {
    const mapEl = mapElRef.current;
    const L = window.L;
    if (!mapEl || !L || !activeDayData) return;

    const pts = (activeDayData.items || []).filter(
      (i) => i.lat != null && i.lng != null
    );
    if (!pts.length) {
      if (markersLayerRef.current) markersLayerRef.current.clearLayers();
      return;
    }

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapEl);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "© OpenStreetMap",
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;
    markersLayerRef.current?.remove();
    markersLayerRef.current = L.layerGroup(
      pts.map((p, i) =>
        L.marker([p.lat, p.lng]).bindPopup(`${i + 1}. ${p.name || ""}`)
      )
    ).addTo(map);

    map.fitBounds(
      pts.map((p) => [p.lat, p.lng]),
      { padding: [30, 30], maxZoom: 15 }
    );
    const timer = setTimeout(() => map.invalidateSize(), 50);
    return () => clearTimeout(timer);
  }, [activeDayData]);

  useEffect(() => {
    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  function toggleInterest(interest) {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  }

  function readForm() {
    return {
      destination: destination.trim(),
      days: Number(days),
      budget: Number(budget),
      travelers: Number(travelers),
      pace,
      diet,
      interests: selectedInterests,
    };
  }

  async function runPlan(body, isRefine = false) {
    setError("");
    if (isRefine) setRefining(true);
    else setLoading(true);

    try {
      const data = await api("/api/plan-trip", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setCurrent(data);
      setActiveDay(0);
      await loadSaved();
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } catch (e) {
      if (e.message !== "auth") setError(e.message);
    } finally {
      setLoading(false);
      setRefining(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runPlan(readForm(), false);
  }

  function handleRefine() {
    const instruction = refineText.trim();
    if (!instruction || !current) return;
    runPlan(
      { ...current.input, instruction, previousPlan: current.plan },
      true
    );
    setRefineText("");
  }

  function handleOpenPlan(saved) {
    setCurrent({ input: saved.request, plan: saved.plan });
    setActiveDay(0);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  async function handleDeletePlan(id) {
    try {
      await api(`/api/trip-plans/${id}`, { method: "DELETE" });
      await loadSaved();
    } catch {
      // ignore
    }
  }

  const plan = current?.plan;
  const breakdown = plan?.breakdown || {
    sight: 0,
    food: 0,
    stay: 0,
    transport: 0,
  };
  const pct = plan?.budget
    ? Math.min(100, (plan.totalCost / plan.budget) * 100)
    : 0;
  const hasMapPoints = Boolean(
    activeDayData?.items?.some((i) => i.lat != null && i.lng != null)
  );

  return (
    <div className="tp-page">
      <PageHero
        title="✨ AI Trip Planner"
        subtitle="Tell us your budget and interests — get a day-by-day plan with real places, food and stays."
        icons={[]}
      />

      <main className="tp-wrap">
        <form className="tp-card" onSubmit={handleSubmit}>
          <div className="tp-grid">
            <div>
              <label htmlFor="tp-destination">Destination</label>
              <input
                id="tp-destination"
                required
                maxLength={80}
                placeholder="e.g. Goa, Manali, Jaipur"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="tp-days">Days</label>
              <input
                id="tp-days"
                type="number"
                min={1}
                max={14}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="tp-budget">Total budget (₹)</label>
              <input
                id="tp-budget"
                type="number"
                min={500}
                step={100}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="tp-travelers">Travelers</label>
              <input
                id="tp-travelers"
                type="number"
                min={1}
                max={20}
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="tp-pace">Pace</label>
              <select
                id="tp-pace"
                value={pace}
                onChange={(e) => setPace(e.target.value)}
              >
                <option value="relaxed">Relaxed</option>
                <option value="balanced">Balanced</option>
                <option value="packed">Packed</option>
              </select>
            </div>

            <div>
              <label htmlFor="tp-diet">Food preference</label>
              <select
                id="tp-diet"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
              >
                <option value="">Anything</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Non-vegetarian">Non-vegetarian</option>
                <option value="Jain">Jain</option>
              </select>
            </div>
          </div>

          <label className="tp-interests-label">Interests</label>
          <div className="tp-chips">
            {INTERESTS.map((interest) => (
              <label className="tp-chip" key={interest}>
                <input
                  type="checkbox"
                  value={interest}
                  checked={selectedInterests.includes(interest)}
                  onChange={() => toggleInterest(interest)}
                />
                <span>{interest[0].toUpperCase() + interest.slice(1)}</span>
              </label>
            ))}
          </div>

          <div className="tp-submit-row">
            <button className="tp-btn" type="submit" disabled={loading || refining}>
              {loading ? "Planning..." : "Plan my trip"}
            </button>
          </div>

          {error && <div className="tp-error">{error}</div>}
        </form>

        {(loading || refining) && (
          <div className="tp-spin">
            ⏳ Building your itinerary… this can take 15–30 seconds.
          </div>
        )}

        {plan && (
          <section ref={resultRef}>
            <div className="tp-card">
              {plan.overBudget && (
                <div className="tp-warn">
                  ⚠️ This plan is {formatInr(plan.totalCost - plan.budget)} over your
                  budget. Try refining: &ldquo;make it cheaper&rdquo;.
                </div>
              )}
              {!plan.groundedInRealPlaces && (
                <div className="tp-warn">
                  We couldn&apos;t load a verified places list for this destination,
                  so suggestions come from general knowledge — double-check names
                  and prices.
                </div>
              )}
              <p>{plan.summary}</p>
              <div className={`tp-bar ${plan.overBudget ? "over" : ""}`}>
                <div style={{ width: `${pct}%` }} />
              </div>
              <div className="tp-stats">
                <span>
                  Estimated total <b>{formatInr(plan.totalCost)}</b> of{" "}
                  {formatInr(plan.budget)}
                </span>
                <span>🏞 Sights <b>{formatInr(breakdown.sight)}</b></span>
                <span>🍽 Food <b>{formatInr(breakdown.food)}</b></span>
                <span>🛏 Stay <b>{formatInr(breakdown.stay)}</b></span>
                <span>🚌 Transport <b>{formatInr(breakdown.transport)}</b></span>
              </div>
              <p className="tp-note tp-mt-sm">
                Costs are estimates for the whole group, not live prices.
              </p>
            </div>

            <div className="tp-split">
              <div className="tp-card">
                <div className="tp-tabs">
                  {(plan.days || []).map((d, i) => (
                    <button
                      type="button"
                      key={d.day ?? i}
                      className={`tp-tab ${i === activeDay ? "active" : ""}`}
                      onClick={() => setActiveDay(i)}
                    >
                      Day {d.day}
                    </button>
                  ))}
                </div>

                <div
                  ref={mapElRef}
                  className="tp-map"
                  style={{ display: hasMapPoints && window.L ? "block" : "none" }}
                />

                {activeDayData && (
                  <>
                    <h3 className="tp-day-heading">
                      {activeDayData.title} · {formatInr(activeDayData.dayCost)}
                    </h3>
                    {(activeDayData.items || []).map((item, idx) => (
                      <div className="tp-item" key={idx}>
                        <div className="tp-time">{item.time}</div>
                        <div>
                          <b>{item.name}</b>
                          <span className={`tp-badge ${item.type || ""}`}>
                            {item.type}
                          </span>
                          {!item.verified && (
                            <span className="tp-unv"> · unverified</span>
                          )}
                          <div className="tp-note">{item.note}</div>
                        </div>
                        <div className="tp-cost">
                          {item.estCost ? formatInr(item.estCost) : "Free"}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div className="tp-card">
                <h3 className="tp-section-heading">💡 Tips</h3>
                <ul className="tp-tips">
                  {(plan.tips || []).map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>

                <h3 className="tp-section-heading tp-mt-lg">Refine this plan</h3>
                <div className="tp-refine-row">
                  <input
                    className="tp-refine-input"
                    maxLength={300}
                    placeholder='e.g. "make day 2 cheaper" or "add more street food"'
                    value={refineText}
                    onChange={(e) => setRefineText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleRefine()}
                  />
                  <button
                    type="button"
                    className="tp-btn ghost"
                    disabled={refining || loading}
                    onClick={handleRefine}
                  >
                    {refining ? "Updating..." : "Update plan"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {savedPlans.length > 0 && (
          <div className="tp-card">
            <h3 className="tp-section-heading">Your saved plans</h3>
            {savedPlans.map((p) => (
              <div className="tp-saved" key={p._id}>
                <span>
                  {p.request?.destination} · {p.request?.days}d ·{" "}
                  {formatInr(p.request?.budget)}{" "}
                  <span className="tp-note">
                    ({new Date(p.createdAt).toLocaleDateString()})
                  </span>
                </span>
                <span className="tp-saved-actions">
                  <button type="button" onClick={() => handleOpenPlan(p)}>
                    Open
                  </button>
                  <button
                    type="button"
                    className="del"
                    onClick={() => handleDeletePlan(p._id)}
                  >
                    Delete
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
