import { useEffect, useState } from "react";

export default function Settings({ settings, onSave }) {
  const [form, setForm] = useState(settings || {});

  useEffect(() => {
    setForm(settings || {});
  }, [settings]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="stack">
      <h2>设置</h2>
      <section className="panel">
        <div className="panel-head"><span>Configuration</span></div>
        <div className="form-grid">
          <label>天气城市<input value={form.weather_location || ""} onChange={(event) => update("weather_location", event.target.value)} /></label>
          <label>天气纬度<input value={form.weather_latitude || ""} onChange={(event) => update("weather_latitude", Number(event.target.value))} /></label>
          <label>天气经度<input value={form.weather_longitude || ""} onChange={(event) => update("weather_longitude", Number(event.target.value))} /></label>
          <label>系统刷新(ms)<input value={form.system_refresh_interval || 1000} onChange={(event) => update("system_refresh_interval", Number(event.target.value))} /></label>
          <label>Picoclaw Agent<input value={form.picoclaw_core_path || ""} onChange={(event) => update("picoclaw_core_path", event.target.value)} /></label>
          <label>Gateway URL<input value={form.picoclaw_gateway_url || ""} onChange={(event) => update("picoclaw_gateway_url", event.target.value)} /></label>
        </div>
        <button className="soft-button" onClick={() => onSave(form)}>保存设置</button>
      </section>
    </div>
  );
}
