from datetime import datetime, timezone
from pathlib import Path


class PicoclawDocs:
    def __init__(self, config, store):
        self.config = config
        self.store = store

    def _safe_path(self, path):
        base = self.config.PICOCLAW_BASE_DIR.resolve()
        target = Path(path).expanduser().resolve()
        if base != target and base not in target.parents:
            raise ValueError("Path is outside the Picoclaw base directory")
        return target

    def list_docs(self):
        settings = self.store.get_settings()
        candidates = {
            "picoclaw_core": settings.get("picoclaw_core_path", str(self.config.PICOCLAW_CORE_MD)),
            "picoclaw_soul": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / "SOUL.md"),
            "picoclaw_user": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / "USER.md"),
            "picoclaw_heartbeat": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / "HEARTBEAT.md"),
            "picoclaw_memory": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / "memory" / "MEMORY.md"),
            "picoclaw_learnings": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / ".learnings" / "LEARNINGS.md"),
            "picoclaw_errors": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / ".learnings" / "ERRORS.md"),
            "picoclaw_feature_requests": str(self.config.PICOCLAW_BASE_DIR / "home" / "workspace" / ".learnings" / "FEATURE_REQUESTS.md"),
            "picoclaw_readme": str(self.config.PICOCLAW_BASE_DIR / "downloads" / "README.md"),
            "picoclaw_readme_zh": str(self.config.PICOCLAW_BASE_DIR / "downloads" / "README.zh.md"),
        }
        docs = []
        for doc_id, path in candidates.items():
            try:
                safe_path = self._safe_path(path)
            except ValueError:
                continue
            docs.append(
                {
                    "id": doc_id,
                    "title": safe_path.name,
                    "path": str(safe_path),
                    "exists": safe_path.exists(),
                }
            )
        return docs

    def get_doc(self, doc_id="picoclaw_core"):
        docs = {doc["id"]: doc for doc in self.list_docs()}
        if doc_id not in docs:
            return {"id": doc_id, "exists": False, "error": "Document is not whitelisted"}, 404

        path = self._safe_path(docs[doc_id]["path"])
        if not path.exists():
            return {
                "id": doc_id,
                "title": path.name,
                "path": str(path),
                "exists": False,
                "last_modified": None,
                "content": "",
                "error": "File does not exist on this Nano",
            }, 404

        stat = path.stat()
        return {
            "id": doc_id,
            "title": path.name,
            "path": str(path),
            "exists": True,
            "last_modified": datetime.fromtimestamp(stat.st_mtime, timezone.utc).isoformat(),
            "content": path.read_text(encoding="utf-8", errors="replace"),
        }, 200
