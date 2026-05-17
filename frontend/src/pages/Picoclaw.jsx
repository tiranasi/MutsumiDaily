import StatusBadge from "../components/cards/StatusBadge";

export default function Picoclaw({ picoclaw, core, onRefresh, onOpenDocs }) {
  return (
    <div className="stack">
      <div className="page-actions">
        <h2>Pico 状态</h2>
        <button className="soft-button" onClick={onRefresh}>刷新状态</button>
      </div>
      <section className="panel">
        <div className="panel-head">
          <span>Gateway</span>
          <StatusBadge status={picoclaw?.gateway || "UNKNOWN"} />
        </div>
        <dl className="kv-list wide">
          <dt>BASE URL</dt><dd>{picoclaw?.base_url || "--"}</dd>
          <dt>HEALTH</dt><dd>{picoclaw?.health || "--"}</dd>
          <dt>READY</dt><dd>{picoclaw?.ready || "--"}</dd>
          <dt>CHECKED</dt><dd>{format(picoclaw?.checked_at)}</dd>
        </dl>
      </section>
      <section className="panel">
        <div className="panel-head">
          <span>Agent 便签</span>
          <StatusBadge status={core?.exists ? "ONLINE" : "WARNING"} />
        </div>
        <dl className="kv-list wide">
          <dt>PATH</dt><dd>{core?.path || "/mnt/sd64/projects/picoclaw/home/workspace/AGENT.md"}</dd>
          <dt>STATUS</dt><dd>{core?.exists ? "FOUND" : core?.error || "UNKNOWN"}</dd>
          <dt>MODIFIED</dt><dd>{format(core?.last_modified)}</dd>
        </dl>
        <button className="soft-button" onClick={onOpenDocs}>打开 AGENT.md</button>
      </section>
    </div>
  );
}

function format(value) {
  return value ? new Date(value).toLocaleString("zh-CN", { hour12: false }) : "--";
}
