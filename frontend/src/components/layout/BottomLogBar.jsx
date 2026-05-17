export default function BottomLogBar({ system, weather, picoclaw }) {
  const entries = [
    `SYSTEM ${system?.timestamp ? "UPDATED" : "WAITING"}`,
    `WEATHER ${weather?.cache?.hit ? "CACHE" : "LIVE"}`,
    `PICOCLAW ${(picoclaw?.gateway || "UNKNOWN").toUpperCase()}`,
  ];

  return (
    <footer className="bottom-log">
      <span>今日状态</span>
      <span>{entries.join(" / ")}</span>
      <span>{new Date().toLocaleString("zh-CN", { hour12: false })}</span>
    </footer>
  );
}
