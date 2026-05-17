import StatusBadge from "../cards/StatusBadge";

export default function TopBar({ activePage, system }) {
  const ip = system?.network?.flatMap((item) => item.ipv4 || []).find((value) => !value.startsWith("127.")) || "192.168.10.109";

  return (
    <header className="topbar">
      <div>
        <h1>MutsumiDaily</h1>
        <p className="muted">今天也安静地运行着。/{labelForPage(activePage)}</p>
      </div>
      <div className="topbar-status">
        <span className="mono">{ip}</span>
        <StatusBadge status="ONLINE" />
        <span className="mono">{new Date().toLocaleTimeString("zh-CN", { hour12: false })}</span>
      </div>
    </header>
  );
}

function labelForPage(page) {
  return {
    dashboard: "today",
    system: "nano",
    weather: "weather",
    picoclaw: "pico",
    docs: "notes",
    settings: "settings",
  }[page] || page;
}
