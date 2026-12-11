import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useShell } from "../shell.jsx";
import { money, fmtRange, colorFor, PERIOD_LABELS } from "../format.js";
import { BarChart, ChartLegend, PeriodTabs, ProgressBar, Empty } from "../ui.jsx";

const PERIODS = [["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]];

export default function Reports() {
  const shell = useShell();
  const [period, setPeriod] = useState("monthly");
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api.summary(period)
      .then((res) => { if (!cancelled) { setS(res); setError(""); } })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [period, shell.version]);

  if (error) return <div className="card error form-error">{error}</div>;
  if (!s) return <div className="empty">Loading reports…</div>;

  const rate = s.income ? Math.round((s.net / s.income) * 100) : 0;

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="crumb">Insights</div>
          <h1>Financial reports</h1>
          <p>Understand how your money moves.</p>
        </div>
        <PeriodTabs label="Report period" value={period} onChange={setPeriod} options={PERIODS} />
      </div>

      <div className="grid stats">
        <div className="card">
          <div className="stat-label">Total income · {PERIOD_LABELS[period]}</div>
          <div className="stat-value num">{money(s.income)}</div>
          <div className="stat-sub up">{fmtRange(s.from, s.to)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Total expenses · {PERIOD_LABELS[period]}</div>
          <div className="stat-value num">{money(s.expense)}</div>
          <div className="stat-sub down">{s.entries} entries in this period</div>
        </div>
        <div className="card">
          <div className="stat-label">Net savings</div>
          <div className={`stat-value num ${s.net < 0 ? "neg" : ""}`}>{money(s.net)}</div>
          <div className={`stat-sub ${s.net >= 0 ? "up" : "down"}`}>{rate}% of income kept</div>
        </div>
      </div>

      <div className="grid two-col">
        <div className="card">
          <div className="card-head">
            <div><h2>Cash flow trend</h2><p>Income and expenses by {period === "daily" ? "day" : period === "weekly" ? "week" : period === "yearly" ? "year" : "month"}</p></div>
            <ChartLegend />
          </div>
          <BarChart series={s.series} />
        </div>

        <div className="card">
          <div className="card-head">
            <div><h2>Expenses by category</h2><p>{s.categories.length ? "Where your money went" : "No expenses in this period"}</p></div>
          </div>
          {s.categories.length === 0 && <Empty title="Nothing to show">Expenses in this period are grouped here.</Empty>}
          {s.categories.map((c) => {
            const share = s.expense ? (c.amount / s.expense) * 100 : 0;
            return (
              <div className="progress-item" key={c.category}>
                <div className="progress-top">
                  <span className="cat-name"><span className="dot" style={{ background: colorFor(c.category) }} />{c.category}</span>
                  <span className="muted num">{money(c.amount)} · {Math.round(share)}%</span>
                </div>
                <div className="track"><div className="fill" style={{ width: `${share}%`, background: colorFor(c.category) }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
