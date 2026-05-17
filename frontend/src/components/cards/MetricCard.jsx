import StatusBadge from "./StatusBadge";

export default function MetricCard({ index, label, value, unit = "", status = "ONLINE", note = "", percent }) {
  const safePercent = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0;

  return (
    <section className="panel metric-card">
      <div className="panel-head">
        <span>{index ? `${index} / ` : ""}{label}</span>
        <StatusBadge status={status} />
      </div>
      <div className="metric-value">
        {value ?? "--"}<span>{unit}</span>
      </div>
      <div className="meter" aria-hidden="true">
        <div style={{ width: `${safePercent}%` }} />
      </div>
      <p className="muted mono">{note || "等待 API 数据"}</p>
    </section>
  );
}
