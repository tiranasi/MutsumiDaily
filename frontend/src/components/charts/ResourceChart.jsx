export default function ResourceChart({ samples = [], keys = ["cpu", "memory", "gpu"] }) {
  const width = 640;
  const height = 220;
  const colors = { cpu: "#779977", memory: "#9eb8c9", gpu: "#d9a7b0", temp: "#d8b85a" };

  return (
    <section className="panel chart-panel">
      <div className="panel-head">
        <span>02 // LIVE METRICS GRAPH</span>
        <span className="muted mono">{samples.length} SAMPLES</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Resource history chart">
        <defs>
          <pattern id="grid" width="32" height="22" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 22" fill="none" stroke="#d8e0d5" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#grid)" />
        {[25, 50, 75].map((tick) => (
          <line key={tick} x1="0" x2={width} y1={height - (tick / 100) * height} y2={height - (tick / 100) * height} className="chart-line" />
        ))}
        {keys.map((key) => (
          <polyline
            key={key}
            fill="none"
            stroke={colors[key]}
            strokeWidth="2"
            points={pointsFor(samples, key, width, height)}
          />
        ))}
      </svg>
      <div className="legend">
        {keys.map((key) => <span key={key}><i style={{ background: colors[key] }} />{key.toUpperCase()}</span>)}
      </div>
    </section>
  );
}

function pointsFor(samples, key, width, height) {
  if (!samples.length) return "";
  return samples
    .map((sample, index) => {
      const x = samples.length === 1 ? width : (index / (samples.length - 1)) * width;
      const value = Number(sample[key] ?? 0);
      const y = height - (Math.max(0, Math.min(100, value)) / 100) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}
