const API_BASE = import.meta.env.VITE_API_URL || "https://booking-manager-t3ol.onrender.com/api";

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Something went wrong with the request.");
  }
  return data;
}

export async function fetchBookings(filters = {}) {
  const params = new URLSearchParams();
  if (filters.date) params.append("date", filters.date);
  if (filters.status && filters.status !== "all") params.append("status", filters.status);
  if (filters.search) params.append("search", filters.search);

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE}/bookings${query}`);
  return handleResponse(res);
}

export async function createBooking(payload) {
  const res = await fetch(`${API_BASE}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updateBooking(id, payload) {
  const res = await fetch(`${API_BASE}/bookings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function deleteBooking(id) {
  const res = await fetch(`${API_BASE}/bookings/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}