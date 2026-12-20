import { store, logout } from "./store";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(path, options = {}) {
  const token = store.getState().auth.token;

  const headers = {
    ...options.headers
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    if (response.status === 401 &&
        token &&
        path !== "/auth/login") {
      store.dispatch(logout());
    }

    throw new Error(data.message || "Request failed");
  }

  return data;
}

export function imageUrl(image) {
  if (!image) return "";

  if (image.startsWith("/api/")) {
    return API_URL.replace(/\/api\/?$/, "") + image;
  }

  return image;
}

export function formatMoney(cents) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD"
  }).format(cents / 100);
}

export function formatPrice(price) {
  return formatMoney(Math.round(price * 100));
}