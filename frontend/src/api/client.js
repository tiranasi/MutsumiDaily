const API_BASE = import.meta.env.VITE_API_BASE || "";

export async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `HTTP ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export function postJson(path, body) {
  return fetchJson(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
