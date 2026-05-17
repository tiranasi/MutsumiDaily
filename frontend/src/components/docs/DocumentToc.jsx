export default function DocumentToc({ markdown = "" }) {
  const headings = markdown
    .split("\n")
    .filter((line) => /^#{1,3}\s+/.test(line))
    .slice(0, 40)
    .map((line) => {
      const level = line.match(/^#+/)[0].length;
      const title = line.replace(/^#{1,3}\s+/, "").trim();
      return { level, title };
    });

  return (
    <aside className="panel doc-index">
      <div className="panel-head"><span>INDEX</span></div>
      {headings.length ? headings.map((item, index) => (
        <div key={`${item.title}-${index}`} className={`toc-item toc-${item.level}`}>{item.title}</div>
      )) : <p className="muted">暂无可解析标题</p>}
    </aside>
  );
}
