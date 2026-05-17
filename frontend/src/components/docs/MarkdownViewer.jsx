import ReactMarkdown from "react-markdown";

export default function MarkdownViewer({ content = "", mode = "rendered" }) {
  return (
    <article className="markdown-viewer">
      {mode === "raw" ? <pre>{content || "No document content."}</pre> : <ReactMarkdown>{content || "No document content."}</ReactMarkdown>}
    </article>
  );
}
