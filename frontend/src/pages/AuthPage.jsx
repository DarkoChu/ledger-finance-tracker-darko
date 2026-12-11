import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { ApiError } from "../api.js";

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    const local = {};
    if (isRegister && !name.trim()) local.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) local.email = "Enter a valid email address.";
    if (password.length < (isRegister ? 8 : 1)) local.password = "Use at least 8 characters.";
    setErrors(local);
    if (Object.keys(local).length) return;

    setBusy(true);
    try {
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setErrors(err instanceof ApiError ? err.errors : {});
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card card">
        <div className="brand"><span className="brand-mark">L</span> Ledger</div>
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="sub">
          {isRegister ? "Track income, expenses and budgets in one place." : "Sign in to see your money."}
        </p>

        <form onSubmit={submit} noValidate>
          {isRegister && (
            <div className="field">
              <label htmlFor="a-name">Full name</label>
              <input id="a-name" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
              {errors.name && <div className="error">{errors.name}</div>}
            </div>
          )}
          <div className="field">
            <label htmlFor="a-email">Email</label>
            <input id="a-email" type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
            {errors.email && <div className="error">{errors.email}</div>}
          </div>
          <div className="field">
            <label htmlFor="a-password">Password</label>
            <input id="a-password" type="password" value={password}
              autoComplete={isRegister ? "new-password" : "current-password"} onChange={(e) => setPassword(e.target.value)} />
            {errors.password && <div className="error">{errors.password}</div>}
          </div>
          {formError && <div className="error form-error" role="alert">{formError}</div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="switch">
          {isRegister ? <>Already have an account? <Link to="/login">Sign in</Link></>
            : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </div>
    </div>
  );
}
