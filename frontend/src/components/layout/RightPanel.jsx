import StatusBadge from "../cards/StatusBadge";
import WeatherCard from "../cards/WeatherCard";
import MutsumiExpression, { moodFromStatus } from "../mutsumi/MutsumiExpression";

export default function RightPanel({ weather, picoclaw, core, system, onNavigate }) {
  const mood = moodFromStatus({ system, picoclaw, doc: core });

  return (
    <aside className="right-panel">
      <section className="panel side-mutsumi">
        <MutsumiExpression mood={mood === "happy" ? "hat-smile" : mood} />
        <div>
          <span className="eyebrow">Mutsumi</span>
          <p>需要时，我在。</p>
        </div>
      </section>
      <WeatherCard weather={weather} />
      <section className="panel">
        <div className="panel-head">
          <span>Pico 状态</span>
          <StatusBadge status={picoclaw?.gateway || "UNKNOWN"} />
        </div>
        <dl className="kv-list">
          <dt>Health</dt><dd>{picoclaw?.health || "--"}</dd>
          <dt>Ready</dt><dd>{picoclaw?.ready || "--"}</dd>
          <dt>BASE URL</dt><dd>{picoclaw?.base_url || "http://127.0.0.1:18790"}</dd>
        </dl>
        <button className="soft-button" onClick={() => onNavigate("picoclaw")}>查看 Pico</button>
      </section>
      <section className="panel quick-panel">
        <div className="panel-head"><span>快捷入口</span></div>
        <button className="soft-button" onClick={() => onNavigate("docs")}>打开便签</button>
        <button className="soft-button" onClick={() => onNavigate("system")}>Nano 状态</button>
      </section>
    </aside>
  );
}
