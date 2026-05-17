const expressionMap = {
  happy: "/pic/happy.png",
  confused: "/pic/confused.png",
  awkward: "/pic/awkward.png",
  pout: "/pic/pout.png",
  hat: "/pic/hat.png",
  "hat-smile": "/pic/hat-smile.png",
};

export default function MutsumiExpression({ mood = "happy", className = "", alt = "小睦表情" }) {
  const src = expressionMap[mood] || expressionMap.happy;
  return <img className={`mutsumi-expression ${className}`} src={src} alt={alt} loading="lazy" />;
}

export function moodFromStatus({ system, picoclaw, doc }) {
  const rootDisk = system?.disk?.root?.percent || 0;
  const cpu = system?.cpu?.percent || 0;
  const memory = system?.memory?.percent || 0;
  const temperature = system?.temperature?.cpu || system?.temperature?.gpu || 0;

  if (picoclaw?.gateway === "offline") return "pout";
  if (doc && doc.exists === false) return "awkward";
  if (rootDisk >= 90) return "pout";
  if (temperature >= 70) return "awkward";
  if (cpu >= 85 || memory >= 85) return "confused";
  if (!system) return "confused";
  return "happy";
}
