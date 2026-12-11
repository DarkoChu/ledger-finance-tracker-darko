import { useEffect, useState } from "react";
import { api, ApiError } from "../api.js";
import { useShell } from "../shell.jsx";
import { money } from "../format.js";
import { CategoryDot, ProgressBar, STATUS_TEXT, statusFor, Empty } from "../ui.jsx";

export default function Budgets() {
  const shell = useShell();
  const [budgets, setBudgets] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api.listBudgets()
      .then((b) => { if (!cancelled) { setBudgets(b); setError(""); } })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [shell.version]);

  const remove = async (b) => {
    if (!window.confirm(`Remove the budget for ${b.category}?`)) return;
    try {
      await api.deleteBudget(b.id);
      shell.refresh();
      shell.notify("Budget removed");
    } catch (err) {
      shell.notify(err instanceof ApiError ? err.message : "Could not remove.");
    }
  };

  const monthName = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const totalLimit = (budgets || []).reduce((a, b) => a + b.monthlyLimit, 0);
  const totalSpent = (budgets || []).reduce((a, b) => a + b.spent, 0);
  const totalPct = totalLimit ? Math.round((totalSpent / totalLimit) * 100) : 0;

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="crumb">This month</div>
          <h1>Budgets</h1>
          <p>Set monthly spending limits and stay on track.</p>
        </div>
        <button className="btn btn-primary" onClick={() => shell.openBudget()}>＋ Create budget</button>
      </div>

      {error && <div className="card error form-error">{error}</div>}
      {budgets === null && !error && <div className="empty">Loading budgets…</div>}

      {budgets && (
        <>
          <div className="card summary-card">
            <div className="card-head">
              <div>
                <h2>{monthName}</h2>
                <p>{money(totalSpent)} spent of {money(totalLimit)} budgeted</p>
              </div>
              <span className={`pill ${totalSpent > totalLimit ? "over" : "ok"}`}>
                {totalSpent > totalLimit ? "Over budget" : `${money(totalLimit - totalSpent)} left`}
              </span>
            </div>
            <ProgressBar percent={totalPct} tone={statusFor(totalPct)} />
          </div>

          {budgets.length === 0 ? (
            <div className="card"><Empty title="No budgets yet">Create a monthly limit for a category to start tracking.</Empty></div>
          ) : (
            <div className="budget-grid">
              {budgets.map((b) => {
                const tone = statusFor(b.percentUsed);
                return (
                  <div className="card budget-card" key={b.id}>
                    <div className="budget-top">
                      <div className="budget-name"><CategoryDot category={b.category} /><h2>{b.category}</h2></div>
                      <span className={`pill ${tone}`}>{STATUS_TEXT[tone]}</span>
                    </div>
                    <div>
                      <div className="big num">{money(b.spent)}</div>
                      <div className="small">spent of {money(b.monthlyLimit)} · {b.percentUsed}% used</div>
                    </div>
                    <ProgressBar percent={b.percentUsed} tone={tone} />
                    <div className="budget-foot">
                      <span className="small num">{money(b.remaining)} remaining</span>
                      <span className="row-actions-inline">
                        <button className="btn btn-ghost btn-sm" onClick={() => shell.openBudget(b)}>Edit</button>
                        <button className="btn-danger" onClick={() => remove(b)}>Remove</button>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
