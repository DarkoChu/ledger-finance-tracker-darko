import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore the session from a saved token on first load.
  useEffect(() => {
    let cancelled = false;
    if (!tokenStore.get()) {
      setReady(true);
      return;
    }
    api.me()
      .then((u) => { if (!cancelled) setUser(u); })
      .catch(() => { tokenStore.clear(); })
      .finally(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, []);

  // The API client fires this when the token expires or is rejected.
  useEffect(() => {
    const onSignedOut = () => setUser(null);
    window.addEventListener("ledger:signed-out", onSignedOut);
    return () => window.removeEventListener("ledger:signed-out", onSignedOut);
  }, []);

  const start = useCallback((res) => {
    tokenStore.set(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback((email, password) => api.login({ email, password }).then(start), [start]);
  const register = useCallback((name, email, password) =>
    api.register({ name, email, password }).then(start), [start]);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const updateUser = useCallback((updated) => setUser(updated), []);

  const value = useMemo(() => ({ user, ready, login, register, logout, updateUser }), [user, ready, login, register, logout, updateUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
