import { ACCENTS, useSettings } from "../settings.jsx";
import { useState } from "react";
import { useAuth } from "../auth.jsx";
import { api } from "../api.js";

export default function Settings() {
  const { accent, setAccent, sidebarExpanded, setSidebarExpanded } = useSettings();
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError(""); setProfileMessage(""); setProfileBusy(true);
    try {
      const updated = await api.updateProfile({ name: name.trim(), email: email.trim() });
      updateUser(updated);
      setName(updated.name); setEmail(updated.email);
      setProfileMessage("Account details updated.");
    } catch (err) { setProfileError(err.message); }
    finally { setProfileBusy(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordError(""); setPasswordMessage("");
    if (newPassword.length < 8) { setPasswordError("Use at least 8 characters for your new password."); return; }
    if (newPassword !== confirmPassword) { setPasswordError("The new passwords do not match."); return; }
    setPasswordBusy(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      setPasswordMessage("Password updated.");
    } catch (err) { setPasswordError(err.message); }
    finally { setPasswordBusy(false); }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Personalize how your ledger looks.</p>
        </div>
      </div>

      <div className="grid two-col settings-account-grid">
        <form className="card" onSubmit={saveProfile}>
          <div className="card-head"><div><h2>Account details</h2><p>Update the name and email on your account.</p></div></div>
          <div className="field"><label htmlFor="settings-name">Name</label><input id="settings-name" value={name} maxLength={80} autoComplete="name" required onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label htmlFor="settings-email">Email</label><input id="settings-email" type="email" value={email} maxLength={160} autoComplete="email" required onChange={(e) => setEmail(e.target.value)} /></div>
          {profileError && <div className="error form-error" role="alert">{profileError}</div>}
          {profileMessage && <div className="settings-success" role="status">{profileMessage}</div>}
          <button className="btn btn-primary btn-sm" disabled={profileBusy}>{profileBusy ? "Saving…" : "Save account details"}</button>
        </form>

        <form className="card" onSubmit={savePassword}>
          <div className="card-head"><div><h2>Change password</h2><p>Choose a password with at least 8 characters.</p></div></div>
          <div className="field"><label htmlFor="settings-current-password">Current password</label><input id="settings-current-password" type="password" value={currentPassword} autoComplete="current-password" required onChange={(e) => setCurrentPassword(e.target.value)} /></div>
          <div className="field"><label htmlFor="settings-new-password">New password</label><input id="settings-new-password" type="password" value={newPassword} minLength={8} autoComplete="new-password" required onChange={(e) => setNewPassword(e.target.value)} /></div>
          <div className="field"><label htmlFor="settings-confirm-password">Confirm new password</label><input id="settings-confirm-password" type="password" value={confirmPassword} minLength={8} autoComplete="new-password" required onChange={(e) => setConfirmPassword(e.target.value)} /></div>
          {passwordError && <div className="error form-error" role="alert">{passwordError}</div>}
          {passwordMessage && <div className="settings-success" role="status">{passwordMessage}</div>}
          <button className="btn btn-primary btn-sm" disabled={passwordBusy}>{passwordBusy ? "Updating…" : "Update password"}</button>
        </form>
      </div>

      <div className="card settings-card">
        <div className="card-head"><div><h2>Sidebar</h2><p>Choose a compact icon rail or the full navigation layout.</p></div></div>
        <label className="sidebar-setting"><span><strong>Show navigation labels</strong><small>Restore the expanded sidebar design.</small></span><input type="checkbox" checked={sidebarExpanded} onChange={(event) => setSidebarExpanded(event.target.checked)} /></label>
      </div>

      <div className="card settings-card">
        <div className="card-head">
          <div>
            <h2>Accent color</h2>
            <p>Used for primary actions, highlights and active navigation.</p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setAccent("emerald")}
          >
            Reset to default
          </button>
        </div>

        <div className="accent-grid">
          {ACCENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`accent-option ${accent === a.id ? "selected" : ""}`}
              aria-pressed={accent === a.id}
              onClick={() => setAccent(a.id)}
            >
              <span className="accent-swatch" style={{ background: a.light.accent }} />
              <span>{a.name}</span>
              {accent === a.id && <span className="accent-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>

        <div className="settings-preview">
          <div className="preview-icon" aria-hidden="true">◎</div>
          <div>
            <strong className="preview-title">A little preview</strong>
            <div className="preview-sub">Your savings overview uses the accent you pick.</div>
          </div>
          <button className="btn btn-primary btn-sm" type="button">Primary action</button>
        </div>
      </div>
    </section>
  );
}
