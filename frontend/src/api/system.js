import { fetchJson } from "./client";

export const getSystem = () => fetchJson("/api/system");
