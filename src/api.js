export const API_URL =
  process.env.REACT_APP_API_URL || "https://santhoshsakthivel.pythonanywhere.com";

export function getAuthHeaders(includeJson = true) {
  const token = localStorage.getItem("taskmate_token");
  const headers = {};

  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export async function apiFetch(path, options = {}, onUnauthorized) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(options.body !== undefined),
      ...(options.headers || {})
    }
  });

  if (response.status === 401 && typeof onUnauthorized === "function") {
    onUnauthorized("Session expired. Please login again.");
    const err = new Error("Session expired. Please login again.");
    err.status = 401;
    throw err;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error((data && data.error) || "Request failed");
    err.status = response.status;
    throw err;
  }

  return data;
}

export function getLocalTodayString() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
}
