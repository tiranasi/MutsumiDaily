import { useMemo, useState } from "react";
import { cardPool, pickDailyCard } from "../../data/cards";

export default function DailyCardPanel() {
  const dailyCard = useMemo(() => pickDailyCard(cardPool), []);
  const [overrideIndex, setOverrideIndex] = useState(null);
  const card = overrideIndex === null ? dailyCard : cardPool[overrideIndex % cardPool.length];

  return (
    <section className="panel daily-card-panel">
      <div className="daily-card-copy">
        <span className="eyebrow">今日卡面</span>
        <h2>{card?.title || "No Card"}</h2>
        <p>{card?.character || "Ave Mujica"} / {new Date().toLocaleDateString("zh-CN")}</p>
      </div>
      {card && <img src={card.image} alt={card.title} loading="lazy" />}
      <button className="soft-button" onClick={() => setOverrideIndex(Math.floor(Math.random() * cardPool.length))}>重新抽取</button>
    </section>
  );
}
