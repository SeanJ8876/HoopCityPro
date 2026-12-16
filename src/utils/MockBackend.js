// Simulated backend: stores users, saved games, and live sessions in localStorage.
const USERS_KEY = "hcp_users";
const GAMES_KEY = "hcp_saved_games";
const LIVE_KEY = "hcp_live";

const delay = (value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), 300));

const fail = (message) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(message)), 300));

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

// A full or blocked storage (for example Safari private mode) shouldn't crash the app.
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // the simulation just won't remember this change
  }
};

// The "token" is just the user's id, which is fine for a simulated backend.
function userFromToken(token) {
  const users = read(USERS_KEY, []);
  return users.find((u) => u.id === token) || null;
}

export function register({ name, email, password }) {
  const users = read(USERS_KEY, []);
  const normalized = email.trim().toLowerCase();

  if (users.some((u) => u.email === normalized)) {
    return fail("An account with this email already exists.");
  }

  const user = { id: crypto.randomUUID(), name, email: normalized, password };
  write(USERS_KEY, [...users, user]);
  return delay({ name, email: normalized });
}

export function login({ email, password }) {
  const users = read(USERS_KEY, []);
  const user = users.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password,
  );

  if (!user) {
    return fail("Incorrect email or password.");
  }

  return delay({ token: user.id });
}

export function checkToken(token) {
  const user = userFromToken(token);
  if (!user) {
    return fail("Invalid token.");
  }
  return delay({ name: user.name, email: user.email });
}

export function getSavedGames(token) {
  const user = userFromToken(token);
  if (!user) {
    return fail("Invalid token.");
  }
  const all = read(GAMES_KEY, {});
  return delay(all[user.id] || []);
}

export function saveGame(game, token) {
  const user = userFromToken(token);
  if (!user) {
    return fail("Invalid token.");
  }
  const all = read(GAMES_KEY, {});
  const mine = all[user.id] || [];

  // Saving the same game twice keeps one copy.
  if (!mine.some((g) => g.id === game.id)) {
    write(GAMES_KEY, { ...all, [user.id]: [game, ...mine] });
  }
  return delay(game);
}

export function deleteGame(gameId, token) {
  const user = userFromToken(token);
  if (!user) {
    return fail("Invalid token.");
  }
  const all = read(GAMES_KEY, {});
  const mine = (all[user.id] || []).filter((g) => g.id !== gameId);
  write(GAMES_KEY, { ...all, [user.id]: mine });
  return delay({ id: gameId });
}

// ----- Live (demo only: stored in this browser, so other members can't see it) -----

export function getLiveSessions() {
  return delay(read(LIVE_KEY, []));
}

export function startLive({ title, links, broadcast }, token) {
  const user = userFromToken(token);
  if (!user) {
    return fail("Invalid token.");
  }
  if (broadcast) {
    return fail(
      "Broadcasting needs the streaming server, which isn't connected in demo mode. Turn it off to just share your links.",
    );
  }
  if (!links || Object.keys(links).length === 0) {
    return fail("Add at least one link to share, or turn on broadcasting.");
  }

  const session = {
    id: crypto.randomUUID(),
    ownerId: user.id,
    title,
    hostName: user.name,
    startedAt: new Date().toISOString(),
    playerUrl: null,
    links,
  };

  // One live per host at a time
  const others = read(LIVE_KEY, []).filter((s) => s.ownerId !== user.id);
  write(LIVE_KEY, [session, ...others]);
  return delay({ id: session.id, whipUrl: null, warnings: [] });
}

export function endLive(id, token) {
  const user = userFromToken(token);
  if (!user) {
    return fail("Invalid token.");
  }
  const remaining = read(LIVE_KEY, []).filter(
    (s) => !(s.id === id && s.ownerId === user.id),
  );
  write(LIVE_KEY, remaining);
  return delay({ message: "Live ended." });
}
