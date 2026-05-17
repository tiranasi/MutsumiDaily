from datetime import datetime, timezone
import threading
import time
from urllib.error import URLError
from urllib.request import urlopen


class PicoclawStatus:
    def __init__(self, store, config):
        self.store = store
        self.config = config
        self.cache_ttl_seconds = 10.0
        self._cache_lock = threading.Lock()
        self._cache_data = None
        self._cache_time = 0.0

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

    def get_cached_status(self):
        now = time.monotonic()
        if self._cache_data is not None and now - self._cache_time < self.cache_ttl_seconds:
            return self._with_cache_meta(self._cache_data, now, True)

        with self._cache_lock:
            now = time.monotonic()
            if self._cache_data is not None and now - self._cache_time < self.cache_ttl_seconds:
                return self._with_cache_meta(self._cache_data, now, True)

            try:
                data = self.get_status()
                self._cache_data = data
                self._cache_time = time.monotonic()
                return self._with_cache_meta(data, self._cache_time, False)
            except Exception:
                if self._cache_data is not None:
                    cached = self._with_cache_meta(self._cache_data, time.monotonic(), True)
                    cached["cache"]["stale"] = True
                    return cached
                raise

    def _with_cache_meta(self, data, now, hit):
        payload = dict(data)
        payload["cache"] = {
            "hit": hit,
            "ttl_seconds": self.cache_ttl_seconds,
            "age_ms": int(max(0.0, now - self._cache_time) * 1000) if self._cache_time else 0,
        }
        return payload
