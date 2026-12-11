import { useEffect, useRef } from "react";
import { money, colorFor } from "./format.js";

export function Modal({ title, subtitle, onClose, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Focus the first field once, when the dialog opens.
  useEffect(() => {
    panelRef.current?.querySelector("input, select, button")?.focus();
  }, []);

  // Escape closes the dialog. Uses a ref so re-renders do not re-attach the listener.
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={panelRef}>
        <h2 id="modal-title">{title}</h2>
        {subtitle && <p className="sub">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return <div className="toast" role="status">{message}</div>;
}

export function PeriodTabs({ value, onChange, options, label }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>
      ))}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

/** Income and expense bars for each bucket of a period. */
export function BarChart({ series }) {
  const max = Math.max(1, ...series.flatMap((p) => [p.income, p.expense]));
  return (
    <div className="chart">
      {series.map((p) => (
        <div className="col" key={p.label + p.from} title={`${p.label}: income ${money(p.income)}, expenses ${money(p.expense)}`}>
          <div className="pair">
            <div className="bar bar-in" style={{ height: `${(p.income / max) * 100}%` }} />
            <div className="bar bar-out" style={{ height: `${(p.expense / max) * 100}%` }} />
          </div>
          <div className="col-label">{p.label}</div>
        </div>
      ))}
    </div>
  );
}

export function ChartLegend() {
  return (
    <div className="legend">
      <span className="l-in">Income</span>
      <span className="l-out">Expenses</span>
    </div>
  );
}

export function statusFor(percent) {
  if (percent >= 100) return "over";
  if (percent >= 85) return "warn";
  return "ok";
}

export const STATUS_TEXT = { ok: "On track", warn: "Near limit", over: "Over budget" };

export function ProgressBar({ percent, tone }) {
  const width = Math.min(100, percent);
  return (
    <div className="track" role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`fill ${tone === "ok" ? "" : tone}`} style={{ width: `${width}%` }} />
    </div>
  );
}

export function CategoryDot({ category }) {
  return <span className="dot" style={{ background: colorFor(category) }} aria-hidden="true" />;
}
