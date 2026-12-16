// Talks to the real HoopCityPro server (the hoopcitypro-api project).
import { BACKEND_URL } from "./config.js";

function checkResponse(res) {
  if (res.ok) {
    return res.json();
  }
  // The server sends { message } with every error.
  return res
    .json()
    .catch(() => ({}))
    .then((body) =>
      Promise.reject(
        new Error(body.message || `Error: ${res.status} ${res.statusText}`),
      ),
    );
}

function request(path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${BACKEND_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  }).then(checkResponse);
}

export function register({ name, email, password }) {
  return request("/signup", {
    method: "POST",
    body: { name, email, password },
  });
}

export function login({ email, password }) {
  return request("/signin", { method: "POST", body: { email, password } });
}

export function checkToken(token) {
  return request("/users/me", { token });
}

export function getSavedGames(token) {
  return request("/games/saved", { token });
}

export function saveGame(game, token) {
  return request("/games/saved", { method: "POST", token, body: { game } });
}

export function deleteGame(gameId, token) {
  return request(`/games/saved/${encodeURIComponent(gameId)}`, {
    method: "DELETE",
    token,
  });
}

export function getLiveSessions() {
  return request("/live");
}

export function startLive(payload, token) {
  return request("/live", { method: "POST", token, body: payload });
}

export function endLive(id, token) {
  return request(`/live/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}
