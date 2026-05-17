import MetricCard from "../components/cards/MetricCard";
import ResourceChart from "../components/charts/ResourceChart";
import WeatherCard from "../components/cards/WeatherCard";
import DailyCardPanel from "../components/mutsumi/DailyCardPanel";
import MutsumiStatusCard from "../components/mutsumi/MutsumiStatusCard";
import SoftStatusBadge from "../components/mutsumi/SoftStatusBadge";

export default function Dashboard({ system, weather, picoclaw, core, samples, onNavigate }) {
  const mem = system?.memory;
  const gpu = system?.gpu;
  const temp = system?.temperature;

  return (
    <div className="today-layout">
      <div className="today-main stack">
        <section className="today-hero panel">
          <div>
            <span className="eyebrow">Today</span>
            <h2>小睦的 Nano 小屋</h2>
            <p>演出已经开始...请欣赏————人偶永不停息的工作</p>
          </div>
          <button className="soft-button" onClick={() => onNavigate("weather")}>查看天气</button>
        </section>
        <WeatherCard weather={weather} variant="medium" />
        <div className="page-grid compact-grid">
          <MetricCard index="" label="CPU" value={system?.cpu?.percent} unit="%" percent={system?.cpu?.percent} note={`${system?.cpu?.cores || "--"} cores`} />
          <MetricCard index="" label="Memory" value={mem?.percent} unit="%" percent={mem?.percent} note={`${mem?.used_mb || "--"} / ${mem?.total_mb || "--"} MB`} />
          <MetricCard index="" label="GPU" value={gpu?.percent ?? 0} unit="%" percent={gpu?.percent ?? 0} status={gpu?.available ? "ONLINE" : "UNKNOWN"} note={gpu?.available ? "tegrastats" : "等待 tegrastats"} />
          <MetricCard index="" label="Temperature" value={temp?.cpu ?? temp?.gpu} unit="°C" percent={temp?.cpu ?? temp?.gpu ?? 0} status={(temp?.cpu || 0) > 70 ? "WARNING" : "ONLINE"} note={`CPU ${temp?.cpu ?? "--"}C / GPU ${temp?.gpu ?? "--"}C`} />
        </div>
        <section className="panel pico-summary">
          <div>
            <span className="eyebrow">Pico</span>
            <h2>{picoclaw?.gateway === "online" ? "Pico 醒着" : "Pico 好像没回应"}</h2>
            <p className="muted">默认便签：{core?.title || "AGENT.md"}</p>
          </div>
          <div className="status-row">
            <SoftStatusBadge status={picoclaw?.health || "unknown"} />
            <SoftStatusBadge status={picoclaw?.ready || "unknown"} />
          </div>
          <button className="soft-button" onClick={() => onNavigate("docs")}>打开便签</button>
        </section>
        <ResourceChart samples={samples} />
        <section className="panel">
          <div className="panel-head"><span>存储</span></div>
          <div className="storage-grid">
            <StorageLine title="Root" disk={system?.disk?.root} />
            <StorageLine title="SD64" disk={system?.disk?.sd64} />
          </div>
        </section>
      </div>
      <aside className="today-side stack">
        <MutsumiStatusCard system={system} picoclaw={picoclaw} doc={core} />
        <DailyCardPanel />
      </aside>
    </div>
  );
}

function StorageLine({ title, disk }) {
  const percent = disk?.percent ?? 0;
  return (
    <div>
      <div className="storage-row">
        <strong>{title}</strong>
        <span className="mono">{disk ? `${disk.used_gb}G / ${disk.total_gb}G (${disk.percent}%)` : "--"}</span>
      </div>
      <div className="meter"><div style={{ width: `${Math.min(100, percent)}%` }} /></div>
    </div>
  );
}
