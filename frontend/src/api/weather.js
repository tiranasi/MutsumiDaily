import { fetchJson, postJson } from "./client";

export const getWeather = () => fetchJson("/api/weather");
export const setWeatherLocation = (payload) => postJson("/api/weather/location", payload);
