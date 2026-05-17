export default function StatusBadge({ status = "UNKNOWN" }) {
  const normalized = String(status || "UNKNOWN").toUpperCase();
  const tone =
    normalized.includes("OK") || normalized.includes("ONLINE")
      ? "ok"
      : normalized.includes("WARN")
        ? "warning"
        : normalized.includes("ERROR") || normalized.includes("OFFLINE")
          ? "error"
          : "idle";

  return <span className={`status-badge status-${tone}`}><i />{labelFor(normalized)}</span>;
}

function labelFor(status) {
  if (status.includes("ONLINE") || status.includes("OK")) return "在线";
  if (status.includes("RUNNING") || status.includes("NORMAL")) return "正常";
  if (status.includes("WARN")) return "需要注意";
  if (status.includes("ERROR") || status.includes("OFFLINE")) return "暂无回应";
  return "等待中";
}
