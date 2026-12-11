import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../api.js";
import { useShell } from "../shell.jsx";
import { money, fmtRange, PERIOD_LABELS } from "../format.js";
import { BarChart, ChartLegend, PeriodTabs, ProgressBar, Empty, statusFor } from "../ui.jsx";
import { TransactionRow } from "./Transactions.jsx";

const PERIODS = [["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]];

export default function Overview() {
  const shell = useShell();
  const [period, setPeriod] = useState("monthly");
  const [summary, setSummary] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [recent, setRecent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.summary(period), api.listBudgets(), api.listTransactions({ period: "all" })])
      .then(([s, b, t]) => {
        if (cancelled) return;
        setSummary(s);
        setBudgets(b);
        setRecent(t.slice(0, 5));
        setError("");
      })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [period, shell.version]);

  const remove = async (t) => {
    if (!window.confirm(`Delete “${t.title}”? This cannot be undone.`)) return;
    try {
      await api.deleteTransaction(t.id);
      shell.refresh();
      shell.notify("Transaction deleted");
    } catch (err) {
      shell.notify(err instanceof ApiError ? err.message : "Could not delete.");
    }
  };

  if (error) return <div className="card error form-error">{error}</div>;
  if (!summary) return <div className="empty">Loading your overview…</div>;

  const net = summary.net;
  return (
    <section>
      <div className="page-head">
        <div>
          <div className="crumb">Student finance</div>
          <h1>Your overview</h1>
          <p>A clear picture of your money, one step at a time.</p>
        </div>
        <PeriodTabs label="Overview period" value={period} onChange={setPeriod} options={PERIODS} />
      </div>

      <div className="grid stats">
        <div className="card">
          <div className="stat-label">Income · {PERIOD_LABELS[period]}</div>
          <div className="stat-value num">{money(summary.income)}</div>
          <div className="stat-sub up">{summary.entries} entries in this period</div>
        </div>
        <div className="card">
          <div className="stat-label">Expenses · {PERIOD_LABELS[period]}</div>
          <div className="stat-value num">{money(summary.expense)}</div>
          <div className={`stat-sub ${net >= 0 ? "" : "down"}`}>
            {net >= 0 ? `You saved ${money(net)}` : `Over by ${money(net)}`} this period
          </div>
        </div>
        <div className="card stat-balance">
          <div className="stat-label">Money left</div>
          <div className="stat-value num">{money(summary.moneyLeft)}</div>
          <div className="stat-sub">Total income minus all expenses</div>
        </div>
      </div>

      <div className="grid two-col">
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Cash flow</h2>
              <p>{fmtRange(summary.from, summary.to)}</p>
            </div>
            <ChartLegend />
          </div>
          <BarChart series={summary.series} />
        </div>

        <div className="card">
          <div className="card-head">
            <div><h2>Budget progress</h2><p>Monthly category limits</p></div>
            <Link className="btn btn-ghost btn-sm" to="/budgets">View all →</Link>
          </div>
          {budgets.length === 0 ? (
            <Empty title="No budgets yet">Create a monthly limit to see progress here.</Empty>
          ) : budgets.slice(0, 5).map((b) => (
            <div className="progress-item" key={b.id}>
              <div className="progress-top">
                <span className="strong">{b.category}</span>
                <span className="muted num">{money(b.spent)} / {money(b.monthlyLimit)}</span>
              </div>
              <ProgressBar percent={b.percentUsed} tone={statusFor(b.percentUsed)} />
            </div>
          ))}
        </div>
      </div>

      <div className="card section-gap">
        <div className="card-head">
          <div><h2>Recent transactions</h2><p>Your latest income and expenses</p></div>
          <Link className="btn btn-ghost btn-sm" to="/transactions">See all →</Link>
        </div>
        {recent && recent.length === 0 && <Empty title="Nothing recorded yet">Add your first income or expense.</Empty>}
        {recent && recent.map((t) => (
          <TransactionRow key={t.id} t={t}
            onEdit={(item) => shell.openTransaction(item.type, item)} onDelete={remove} />
        ))}
      </div>
    </section>
  );
}
