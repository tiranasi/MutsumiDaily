from datetime import datetime, timezone
from urllib.error import URLError
from urllib.request import urlopen


class PicoclawStatus:
    def __init__(self, store, config):
        self.store = store
        self.config = config

    def _base_url(self):
        settings = self.store.get_settings()
        return str(settings.get("picoclaw_gateway_url", self.config.PICOCLAW_GATEWAY_URL)).rstrip("/")

    def _check(self, path):
        url = f"{self._base_url()}{path}"
        try:
            with urlopen(url, timeout=2) as response:
                status = response.status
                body = response.read(512).decode("utf-8", errors="replace")
            return {"ok": 200 <= status < 300, "status": status, "body": body}
        except URLError as exc:
            return {"ok": False, "status": None, "error": str(exc)}
        except Exception as exc:  # pragma: no cover - defensive
            return {"ok": False, "status": None, "error": str(exc)}

    def get_status(self):
        health = self._check("/health")
        ready = self._check("/ready")
        gateway_online = health["ok"] or ready["ok"]
        return {
            "gateway": "online" if gateway_online else "offline",
            "health": "ok" if health["ok"] else "error",
            "ready": "ok" if ready["ok"] else "error",
            "base_url": self._base_url(),
            "checked_at": datetime.now(timezone.utc).isoformat(),
            "details": {"health": health, "ready": ready},
        }
