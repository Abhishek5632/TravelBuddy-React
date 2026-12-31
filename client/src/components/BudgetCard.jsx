import { inr } from "../services/api";

function BudgetCard({ plan }) {
  const percent = Math.min(100, (plan.totalCost / plan.budget) * 100);
  const b = plan.breakdown;

  return (
    <div className="card">
      {plan.overBudget && (
        <div className="warn">
          ⚠️ This plan is {inr(plan.totalCost - plan.budget)} over your budget. Try refining: "make it cheaper".
        </div>
      )}
      {!plan.groundedInRealPlaces && (
        <div className="warn">
          We couldn't load a verified places list for this destination, so suggestions come from general
          knowledge — double-check names and prices.
        </div>
      )}
      <p>{plan.summary}</p>
      <div className={`bar ${plan.overBudget ? "over" : ""}`}>
        <div style={{ width: `${percent}%` }} />
      </div>
      <div className="stats">
        <span>Estimated total <b>{inr(plan.totalCost)}</b> of {inr(plan.budget)}</span>
        <span>🏞 Sights <b>{inr(b.sight)}</b></span>
        <span>🍽 Food <b>{inr(b.food)}</b></span>
        <span>🛏 Stay <b>{inr(b.stay)}</b></span>
        <span>🚌 Transport <b>{inr(b.transport)}</b></span>
      </div>
      <p className="note" style={{ marginTop: 6 }}>Costs are estimates for the whole group, not live prices.</p>
    </div>
  );
}

export default BudgetCard;
