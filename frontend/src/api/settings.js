import { fetchJson, postJson } from "./client";

export const getSettings = () => fetchJson("/api/settings");
export const saveSettings = (payload) => postJson("/api/settings", payload);
