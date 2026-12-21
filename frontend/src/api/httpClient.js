const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function httpRequest(path, options = {}) {
  const token = localStorage.getItem('techcontrol_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || 'Error al comunicarse con el servidor');
  }
  return payload;
}