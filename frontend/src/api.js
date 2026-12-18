// Small wrapper around fetch for the Spring Boot API.
// Every call goes through /api (proxied to the backend in dev/preview).

const TOKEN_KEY = "ledger.token";

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const tokenStore = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage unavailable */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  }
};

async function request(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the backend is running.", 0);
  }

  if (res.status === 401 && token) {
    tokenStore.clear();
    window.dispatchEvent(new Event("ledger:signed-out"));
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data.errors || {});
  }
  return data;
}

const qs = (params) => {
  const s = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") s.set(k, v); });
  const str = s.toString();
  return str ? `?${str}` : "";
};

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  me: () => request("/auth/me"),
  updateProfile: (body) => request("/auth/me", { method: "PUT", body }),
  changePassword: (body) => request("/auth/password", { method: "PUT", body }),

  summary: (period) => request(`/summary${qs({ period })}`),

  listTransactions: (filters = {}) => request(`/transactions${qs(filters)}`),
  createTransaction: (body) => request("/transactions", { method: "POST", body }),
  updateTransaction: (id, body) => request(`/transactions/${id}`, { method: "PUT", body }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: "DELETE" }),

  listBudgets: () => request("/budgets"),
  createBudget: (body) => request("/budgets", { method: "POST", body }),
  updateBudget: (id, body) => request(`/budgets/${id}`, { method: "PUT", body }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: "DELETE" }),

  resetDemo: () => request("/demo/reset", { method: "POST" })
};
