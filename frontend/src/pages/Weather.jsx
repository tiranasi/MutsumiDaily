import { useState } from "react";
import WeatherCard from "../components/cards/WeatherCard";

export default function Weather({ weather, onSaveLocation }) {
  const [form, setForm] = useState({
    name: weather?.location?.name || "Suzhou",
    country: weather?.location?.country || "CN",
    latitude: weather?.location?.latitude || 31.2989,
    longitude: weather?.location?.longitude || 120.5853,
  });

  return (
    <div className="stack">
      <h2>天气</h2>
      <WeatherCard weather={weather} variant="large" />
      <section className="panel">
        <div className="panel-head"><span>LOCATION SETTINGS</span></div>
        <div className="form-grid">
          <label>城市<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>国家<input value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} /></label>
          <label>纬度<input type="number" step="0.0001" value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} /></label>
          <label>经度<input type="number" step="0.0001" value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} /></label>
        </div>
        <button className="soft-button" onClick={() => onSaveLocation(form)}>保存天气位置</button>
      </section>
    </div>
  );
}
