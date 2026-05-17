import MetricCard from "../components/cards/MetricCard";
import ResourceChart from "../components/charts/ResourceChart";

export default function System({ system, samples, onRefresh }) {
  const sd = system?.disk?.sd64;
  const root = system?.disk?.root;
  return (
    <div className="stack">
      <div className="page-actions">
        <h2>Nano 状态</h2>
        <button className="soft-button" onClick={onRefresh}>刷新状态</button>
      </div>
      <div className="page-grid">
        <MetricCard index="" label="CPU" value={system?.cpu?.percent} unit="%" percent={system?.cpu?.percent} />
        <MetricCard index="" label="Memory" value={system?.memory?.percent} unit="%" percent={system?.memory?.percent} />
        <MetricCard index="" label="GPU" value={system?.gpu?.percent ?? 0} unit="%" percent={system?.gpu?.percent ?? 0} status={system?.gpu?.available ? "ONLINE" : "UNKNOWN"} />
        <MetricCard index="" label="Temperature" value={system?.temperature?.cpu ?? system?.temperature?.gpu} unit="°C" percent={system?.temperature?.cpu ?? 0} />
        <MetricCard index="" label="Root Disk" value={root?.percent} unit="%" percent={root?.percent} status={(root?.percent || 0) >= 90 ? "WARNING" : "ONLINE"} note={root ? `${root.free_gb}G free` : ""} />
        <MetricCard index="" label="SD Card" value={sd?.percent} unit="%" percent={sd?.percent} note={sd ? `${sd.free_gb}G free / /mnt/sd64` : ""} />
      </div>
      <ResourceChart samples={samples} keys={["cpu", "memory", "gpu", "temp"]} />
      <section className="panel">
        <div className="panel-head"><span>Network</span></div>
        <div className="network-list">
          {(system?.network || []).map((item) => (
            <div key={item.name}><strong>{item.name}</strong><span className="mono">{(item.ipv4 || []).join(" / ")}</span></div>
          ))}
        </div>
      </section>
    </div>
  );
}
