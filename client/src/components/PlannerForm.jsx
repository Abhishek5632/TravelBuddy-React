import { useState } from "react";

const INTERESTS = ["food", "nature", "culture", "adventure", "nightlife", "shopping", "relaxation", "history", "photography"];

function PlannerForm({ onSubmit, loading, error }) {
  const [form, setForm] = useState({
    destination: "",
    days: 3,
    budget: 15000,
    travelers: 2,
    pace: "balanced",
    diet: "",
    interests: [],
  });

  const change = (e) => setForm({ ...form, [e.target.id]: e.target.value });

  function toggleInterest(name) {
    const interests = form.interests.includes(name)
      ? form.interests.filter((i) => i !== name)
      : [...form.interests, name];
    setForm({ ...form, interests });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="grid">
        <div>
          <label htmlFor="destination">Destination</label>
          <input id="destination" required maxLength="80" placeholder="e.g. Goa, Manali, Jaipur" value={form.destination} onChange={change} />
        </div>
        <div>
          <label htmlFor="days">Days</label>
          <input id="days" type="number" min="1" max="14" required value={form.days} onChange={change} />
        </div>
        <div>
          <label htmlFor="budget">Total budget (₹)</label>
          <input id="budget" type="number" min="500" step="100" required value={form.budget} onChange={change} />
        </div>
        <div>
          <label htmlFor="travelers">Travelers</label>
          <input id="travelers" type="number" min="1" max="20" required value={form.travelers} onChange={change} />
        </div>
        <div>
          <label htmlFor="pace">Pace</label>
          <select id="pace" value={form.pace} onChange={change}>
            <option value="relaxed">Relaxed</option>
            <option value="balanced">Balanced</option>
            <option value="packed">Packed</option>
          </select>
        </div>
        <div>
          <label htmlFor="diet">Food preference</label>
          <select id="diet" value={form.diet} onChange={change}>
            <option value="">Anything</option>
            <option>Vegetarian</option>
            <option>Vegan</option>
            <option>Non-vegetarian</option>
            <option>Jain</option>
          </select>
        </div>
      </div>

      <label style={{ marginTop: 16 }}>Interests</label>
      <div className="chips">
        {INTERESTS.map((name) => (
          <label className="chip" key={name}>
            <input type="checkbox" checked={form.interests.includes(name)} onChange={() => toggleInterest(name)} />
            <span>{name[0].toUpperCase() + name.slice(1)}</span>
          </label>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <button className="btn" disabled={loading}>Plan my trip</button>
      </div>
      {error && <div className="error" style={{ display: "block" }}>{error}</div>}
    </form>
  );
}

export default PlannerForm;
