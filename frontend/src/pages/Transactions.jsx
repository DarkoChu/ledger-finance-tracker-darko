import { useEffect, useState } from "react";
import { api, ApiError } from "../api.js";
import { useShell } from "../shell.jsx";
import { CategoryDot } from "../ui.jsx";
import { PeriodTabs, Empty } from "../ui.jsx";
import { money, fmtDate } from "../format.js";

export const PERIOD_OPTIONS = [["all", "All"], ["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]];

/** One transaction row, shared by Overview and Transactions. */
export function TransactionRow({ t, onEdit, onDelete }) {
  const isIncome = t.type === "INCOME";
  return (
    <div className="row">
      <div className="row-main">
        <div className="title">{t.title}</div>
        <div className="meta">{t.note || (isIncome ? "Income" : "Expense")}</div>
      </div>
      <div className="cat cat-col"><CategoryDot category={t.category} /><span>{t.category}</span></div>
      <div className="meta date-col">{fmtDate(t.txDate)}</div>
      <div className={`amount ${isIncome ? "in" : "out"}`}>{isIncome ? "+" : "−"} {money(t.amount)}</div>
      <div className="row-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(t)} aria-label={`Edit ${t.title}`}>Edit</button>
        <button className="btn-danger" onClick={() => onDelete(t)} aria-label={`Delete ${t.title}`}>Delete</button>
      </div>
    </div>
  );
}

export default function Transactions() {
  const shell = useShell();
  const [period, setPeriod] = useState("all");
  const [type, setType] = useState("all");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  // Debounce the search box so the API is not called on every keystroke.
  useEffect(() => {
    const id = setTimeout(() => setQ(search.trim()), 250);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    api.listTransactions({ period, type, q })
      .then((list) => { if (!cancelled) { setItems(list); setError(""); } })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [period, type, q, shell.version]);

  const income = (items || []).filter((t) => t.type === "INCOME").reduce((a, t) => a + t.amount, 0);
  const expense = (items || []).filter((t) => t.type === "EXPENSE").reduce((a, t) => a + t.amount, 0);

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

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="crumb">Ledger</div>
          <h1>Transactions</h1>
          <p>Manage every income and expense.</p>
        </div>
        <div className="head-actions">
          <button className="btn" onClick={() => shell.openTransaction("INCOME")}>＋ Add income</button>
          <button className="btn btn-primary" onClick={() => shell.openTransaction("EXPENSE")}>＋ Add expense</button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search">
          <input type="search" value={search} placeholder="Search by title, category or note"
            aria-label="Search transactions" onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="compact" value={type} aria-label="Filter by type" onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option>
          <option value="income">Income only</option>
          <option value="expense">Expenses only</option>
        </select>
        <PeriodTabs label="Transaction period" value={period} onChange={setPeriod} options={PERIOD_OPTIONS} />
      </div>

      <div className="card">
        <div className="list-head">
          <span>Transaction</span><span className="cat-col">Category</span><span className="date-col">Date</span><span>Amount</span><span />
        </div>
        {error && <div className="error form-error">{error}</div>}
        {items === null && !error && <div className="empty">Loading…</div>}
        {items && items.length === 0 && (
          <Empty title="No transactions match">Try another search or period, or add a new entry.</Empty>
        )}
        {items && items.map((t) => (
          <TransactionRow key={t.id} t={t}
            onEdit={(item) => shell.openTransaction(item.type, item)} onDelete={remove} />
        ))}
        {items && items.length > 0 && (
          <div className="table-foot">
            <span>{items.length} transaction{items.length === 1 ? "" : "s"}</span>
            <span>
              Income <strong className="in num">{money(income)}</strong> · Expenses <strong className="out num">{money(expense)}</strong>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
