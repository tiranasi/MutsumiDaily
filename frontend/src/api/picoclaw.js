import { fetchJson } from "./client";

export const getPicoclawStatus = () => fetchJson("/api/picoclaw/status");
export const getPicoclawCore = () => fetchJson("/api/picoclaw/core");
export const getDocuments = () => fetchJson("/api/docs");
export const getDocument = (id) => fetchJson(`/api/docs/${id}`);
