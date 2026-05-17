export default function SoftStatusBadge({ status = "unknown", children }) {
  const tone = toneFor(status);
  const label = children || labelFor(status);
  return <span className={`soft-status soft-status-${tone}`}><i />{label}</span>;
}

function toneFor(status) {
  const value = String(status || "").toLowerCase();
  if (value.includes("online") || value.includes("ok") || value.includes("normal")) return "ok";
  if (value.includes("warn") || value.includes("missing")) return "warn";
  if (value.includes("error") || value.includes("offline")) return "error";
  return "idle";
}

function labelFor(status) {
  const value = String(status || "").toLowerCase();
  if (value.includes("online") || value.includes("ok")) return "在线";
  if (value.includes("normal")) return "正常";
  if (value.includes("warn") || value.includes("missing")) return "需要注意";
  if (value.includes("offline") || value.includes("error")) return "暂无回应";
  return "等待中";
}
