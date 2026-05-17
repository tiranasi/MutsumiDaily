import { CloudSun, Cpu, FileText, Gauge, Settings, ShieldCheck } from "lucide-react";

const items = [
  ["dashboard", "Today", Gauge],
  ["system", "Nano", Cpu],
  ["weather", "Weather", CloudSun],
  ["picoclaw", "Pico", ShieldCheck],
  ["docs", "Notes", FileText],
  ["settings", "Settings", Settings],
];

export default function SideNav({ active, onChange }) {
  return (
    <nav className="sidenav">
      <div className="nav-title">Mutsumi Room</div>
      {items.map(([id, label, Icon]) => (
        <button key={id} className={active === id ? "active" : ""} onClick={() => onChange(id)} title={label}>
          <Icon size={17} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
