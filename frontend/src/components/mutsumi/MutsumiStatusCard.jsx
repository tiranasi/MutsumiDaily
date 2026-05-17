import MutsumiExpression, { moodFromStatus } from "./MutsumiExpression";
import SoftStatusBadge from "./SoftStatusBadge";

export default function MutsumiStatusCard({ system, picoclaw, doc }) {
  const mood = moodFromStatus({ system, picoclaw, doc });
  const line = lineForMood(mood);
  const picoStatus = picoclaw?.gateway === "online" ? "Pico 醒着" : "Pico 好像没回应";

  return (
    <section className="panel mutsumi-status-card">
      <div className="mutsumi-status-copy">
        <span className="eyebrow">小睦状态</span>
        <h2>{line}</h2>
        <p>{picoStatus}。Nano {system ? "也在安静运行" : "还在等待回应"}。</p>
        <div className="status-row">
          <SoftStatusBadge status={picoclaw?.gateway || "unknown"} />
          <SoftStatusBadge status={doc?.exists === false ? "missing" : "normal"}>{doc?.exists === false ? "便签缺失" : "便签可读"}</SoftStatusBadge>
        </div>
      </div>
      <MutsumiExpression mood={mood === "happy" ? "hat-smile" : mood} className="mutsumi-status-image" />
    </section>
  );
}

function lineForMood(mood) {
  if (mood === "pout") return "有一点需要注意。";
  if (mood === "awkward") return "好像哪里不太对。";
  if (mood === "confused") return "还在确认状态。";
  return "今天也安静地运行着。";
}
