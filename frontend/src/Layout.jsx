import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { useAuth } from "./auth.jsx";
import { useShell } from "./shell.jsx";
import { api, ApiError } from "./api.js";
import { TransactionForm, BudgetForm } from "./forms.jsx";
import { Toast } from "./ui.jsx";
import Brand from "./Brand.jsx";
import { useSettings } from "./settings.jsx";

const NAV = [
  { to: "/", label: "Overview", icon: "◎", end: true },
  { to: "/transactions", label: "Transactions", icon: "⇄" },
  { to: "/statistics", label: "Statistics", icon: "◔" },
  { to: "/budgets", label: "Budgets", icon: "◫" }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const shell = useShell();
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef(null);
  const { sidebarExpanded } = useSettings();
  const [navTip, setNavTip] = useState(null);

  const showNavTip = (event, label) => {
    if (sidebarExpanded || window.innerWidth <= 820) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setNavTip({ label, top: rect.top + rect.height / 2, left: rect.right + 12 });
  };

  useEffect(() => {
    const main = mainRef.current;
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = main.querySelector("main > section");
    const heading = section?.querySelector(".page-head");
    if (heading) animate(heading, { opacity: [0, 1], y: [18, 0], duration: 650, ease: "outExpo" });
    const cards = section?.querySelectorAll(".card, .adv-banner, .tx-group");
    if (cards?.length) animate(cards, { opacity: [0, 1], y: [20, 0], scale: [.985, 1], delay: stagger(55, { start: 100 }), duration: 720, ease: "outExpo" });
    const bars = section?.querySelectorAll(".bar, .wd-bar");
    if (bars?.length) animate(bars, { scaleY: [0.08, 1], duration: 900, delay: stagger(24), ease: "outBack", composition: "none" });
  }, [location.pathname, location.search]);

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const restoreSample = async () => {
    try {
      await api.resetDemo();
      shell.refresh();
      shell.notify("Sample data restored");
    } catch (err) {
      shell.notify(err instanceof ApiError ? err.message : "Could not restore sample data.");
    }
  };

  return (
    <div className={`app ${sidebarExpanded ? "app-sidebar-expanded" : "app-sidebar-compact"}`}>
      <aside className={`sidebar ${sidebarExpanded ? "sidebar-expanded" : "sidebar-compact"}`} aria-label="Main navigation">
        <Brand />
        <div className="side-section-label">NAVIGATION</div>
        <nav className="nav-list">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="nav-btn" data-label={n.label}
              onMouseEnter={(event) => showNavTip(event, n.label)} onMouseLeave={() => setNavTip(null)}
              onFocus={(event) => showNavTip(event, n.label)} onBlur={() => setNavTip(null)}>
              <span className="nav-icon" aria-hidden="true">{n.icon}</span><span className="nav-title">{n.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="nav-btn" data-label="Settings"
            onMouseEnter={(event) => showNavTip(event, "Settings")} onMouseLeave={() => setNavTip(null)}
            onFocus={(event) => showNavTip(event, "Settings")} onBlur={() => setNavTip(null)}>
            <span className="nav-icon" aria-hidden="true">⚙</span><span className="nav-title">Settings</span>
          </NavLink>
          <div className="sidebar-foot">
            <div className="account-card">
              <div className="account-avatar" aria-hidden="true">{user?.name?.trim()?.charAt(0)?.toUpperCase() || "L"}</div>
              <div className="account-copy"><div className="user-name">{user?.name}</div><div className="user-role">{user?.email}</div></div>
              <span className="account-presence" data-tooltip="Account active" />
            </div>
            <div className="account-links"><button className="link-btn" onClick={restoreSample}>↻ <span>Restore sample data</span></button><button className="link-btn" onClick={signOut}>↗ <span>Sign out</span></button></div>
          </div>
          <div className="compact-account" data-tooltip={`${user?.name || "Account"} · ${user?.email || ""}`} aria-label={`Signed in as ${user?.name || "Account"}`}>
            <span className="account-avatar" aria-hidden="true">{user?.name?.trim()?.charAt(0)?.toUpperCase() || "L"}</span>
          </div>
        </div>
      </aside>
      {navTip && <div className="nav-tooltip-portal" role="tooltip" style={{ top: navTip.top, left: navTip.left }}>{navTip.label}</div>}

      <main ref={mainRef}>
        <div className="topbar">
          <div className="topbar-actions">
            <span className="secure">● Saved to your account</span>
            <button className="btn btn-primary" onClick={() => shell.openTransaction("EXPENSE")}>＋ Add transaction</button>
          </div>
        </div>
        <Outlet />
      </main>

      <div className="mobile-signout">
        <button className="link-btn" onClick={signOut}>
          Sign out
        </button>
      </div>

      {shell.form?.kind === "tx" && (
        <TransactionForm key={`tx-${shell.form.item?.id ?? "new"}-${shell.form.type}`}
          type={shell.form.type} item={shell.form.item} onClose={shell.closeForm} />
      )}
      {shell.form?.kind === "budget" && (
        <BudgetForm key={`budget-${shell.form.item?.id ?? "new"}-${shell.form.category ?? ""}`}
          item={shell.form.item} category={shell.form.category} onClose={shell.closeForm} />
      )}
      <Toast message={shell.toastMsg} />
    </div>
  );
}
