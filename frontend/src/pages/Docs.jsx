import { useState } from "react";
import DocumentToc from "../components/docs/DocumentToc";
import MarkdownViewer from "../components/docs/MarkdownViewer";

export default function Docs({ core, documents = [], activeDocId, onSelectDoc, onRefresh }) {
  const [mode, setMode] = useState("rendered");
  const content = core?.content || "";

  return (
    <div className="stack">
      <div className="page-actions">
        <div>
          <h2>Pico 便签</h2>
          <p className="muted mono">路径 {core?.path || "/mnt/sd64/projects/picoclaw/home/workspace/AGENT.md"}</p>
        </div>
        <div className="segmented">
          <button className={mode === "rendered" ? "active" : ""} onClick={() => setMode("rendered")}>阅读</button>
          <button className={mode === "raw" ? "active" : ""} onClick={() => setMode("raw")}>原文</button>
          <button onClick={onRefresh}>刷新</button>
        </div>
      </div>
      {!core?.exists && <div className="notice">当前 Nano 上没有找到 AGENT.md：{core?.error || "文件不存在"}</div>}
      <div className="docs-layout">
        <div className="doc-sidebar">
          <section className="panel doc-index">
            <div className="panel-head"><span>便签列表</span></div>
            <div className="doc-list">
              {documents.length ? documents.map((doc) => (
                <button
                  key={doc.id}
                  className={activeDocId === doc.id ? "active" : ""}
                  onClick={() => onSelectDoc(doc.id)}
                >
                  <span>{doc.title}</span>
                  <small>{doc.exists ? "FOUND" : "MISSING"}</small>
                </button>
              )) : <p className="muted">等待文档清单</p>}
            </div>
          </section>
          <DocumentToc markdown={content} />
        </div>
        <section className="panel doc-panel">
          <MarkdownViewer content={content} mode={mode} />
        </section>
      </div>
    </div>
  );
}
