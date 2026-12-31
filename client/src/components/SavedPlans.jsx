import { inr } from "../services/api";

function SavedPlans({ plans, onOpen, onDelete }) {
  if (!plans.length) return null;

  return (
    <div className="card">
      <h3 style={{ marginBottom: 8 }}>Your saved plans</h3>
      {plans.map((p) => (
        <div className="saved" key={p._id}>
          <span>
            {p.request.destination} · {p.request.days}d · {inr(p.request.budget)}{" "}
            <span className="note">({new Date(p.createdAt).toLocaleDateString()})</span>
          </span>
          <span>
            <button type="button" onClick={() => onOpen(p)}>Open</button>
            <button type="button" className="del" onClick={() => onDelete(p._id)}>Delete</button>
          </span>
        </div>
      ))}
    </div>
  );
}

export default SavedPlans;
