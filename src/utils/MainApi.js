// The one place the app imports account, saved-game, and live functions from.
// With no BACKEND_URL in config.js it uses the simulated backend (MockBackend.js).
// With a BACKEND_URL it talks to the real server (RealBackend.js).
// Both files export the same function names, so no other file has to change.
import { BACKEND_URL } from "./config.js";
import * as mock from "./MockBackend.js";
import * as real from "./RealBackend.js";

export const isRealBackend = Boolean(BACKEND_URL);

const api = isRealBackend ? real : mock;

export const register = api.register;
export const login = api.login;
export const checkToken = api.checkToken;
export const getSavedGames = api.getSavedGames;
export const saveGame = api.saveGame;
export const deleteGame = api.deleteGame;
export const getLiveSessions = api.getLiveSessions;
export const startLive = api.startLive;
export const endLive = api.endLive;
