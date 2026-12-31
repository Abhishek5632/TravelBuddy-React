import { useState } from "react";
import TripMap from "./TripMap";
import { inr } from "../services/api";

function DayPlan({ days }) {
  const [active, setActive] = useState(0);
  const day = days[active];
  if (!day) return null;
  const points = day.items.filter((i) => i.lat != null);

  return (
    <div className="card">
      <div className="tabs">
        {days.map((d, i) => (
          <button key={d.day} type="button" className={`tab ${i === active ? "active" : ""}`} onClick={() => setActive(i)}>
            Day {d.day}
          </button>
        ))}
      </div>

      {points.length > 0 && <TripMap points={points} />}

      <h3 style={{ marginBottom: 6 }}>{day.title} · {inr(day.dayCost)}</h3>
      {day.items.map((item, i) => (
        <div className="item" key={i}>
          <div className="time">{item.time}</div>
          <div>
            <b>{item.name}</b>
            <span className={`badge ${item.type}`}>{item.type}</span>
            {!item.verified && <span className="unv"> · unverified</span>}
            <div className="note">{item.note}</div>
          </div>
          <div className="cost">{item.estCost ? inr(item.estCost) : "Free"}</div>
        </div>
      ))}
    </div>
  );
}

export default DayPlan;
