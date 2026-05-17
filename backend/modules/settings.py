from datetime import datetime, timezone
import json
import sqlite3


def utc_now():
    return datetime.now(timezone.utc).isoformat()


class SettingsStore:
    def __init__(self, db_path, config):
        self.db_path = db_path
        self.config = config
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()
        self._seed_defaults()

    def _connect(self):
        return sqlite3.connect(self.db_path)

    def _init_db(self):
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS settings (
                  key TEXT PRIMARY KEY,
                  value TEXT NOT NULL,
                  updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS weather_cache (
                  location_key TEXT PRIMARY KEY,
                  data_json TEXT NOT NULL,
                  updated_at TEXT NOT NULL
                )
                """
            )

    def _seed_defaults(self):
        defaults = {
            "weather_location": self.config.WEATHER_DEFAULT_NAME,
            "weather_country": self.config.WEATHER_DEFAULT_COUNTRY,
            "weather_latitude": self.config.WEATHER_DEFAULT_LAT,
            "weather_longitude": self.config.WEATHER_DEFAULT_LON,
            "system_refresh_interval": self.config.SYSTEM_REFRESH_INTERVAL_MS,
            "weather_refresh_interval": self.config.WEATHER_REFRESH_INTERVAL_MS,
            "picoclaw_core_path": str(self.config.PICOCLAW_CORE_MD),
            "picoclaw_gateway_url": self.config.PICOCLAW_GATEWAY_URL,
            "theme": "terminal-dark",
        }
        current = self.get_settings()
        missing = {key: value for key, value in defaults.items() if key not in current}
        updates = dict(missing)
        if _safe_int(current.get("system_refresh_interval", defaults["system_refresh_interval"])) < defaults["system_refresh_interval"]:
            updates["system_refresh_interval"] = defaults["system_refresh_interval"]
        if updates:
            self.update_settings(updates)

    def get_settings(self):
        with self._connect() as conn:
            rows = conn.execute("SELECT key, value FROM settings").fetchall()
        settings = {}
        for key, value in rows:
            try:
                settings[key] = json.loads(value)
            except json.JSONDecodeError:
                settings[key] = value
        return settings

    def update_settings(self, values):
        now = utc_now()
        with self._connect() as conn:
            for key, value in values.items():
                conn.execute(
                    """
                    INSERT INTO settings(key, value, updated_at)
                    VALUES(?, ?, ?)
                    ON CONFLICT(key) DO UPDATE SET
                      value=excluded.value,
                      updated_at=excluded.updated_at
                    """,
                    (key, json.dumps(value, ensure_ascii=False), now),
                )
        return self.get_settings()

    def get_weather_cache(self, location_key):
        with self._connect() as conn:
            row = conn.execute(
                "SELECT data_json, updated_at FROM weather_cache WHERE location_key = ?",
                (location_key,),
            ).fetchone()
        if not row:
            return None
        return {"data": json.loads(row[0]), "updated_at": row[1]}

    def set_weather_cache(self, location_key, data):
        now = utc_now()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO weather_cache(location_key, data_json, updated_at)
                VALUES(?, ?, ?)
                ON CONFLICT(location_key) DO UPDATE SET
                  data_json=excluded.data_json,
                  updated_at=excluded.updated_at
                """,
                (location_key, json.dumps(data, ensure_ascii=False), now),
            )
        return now


def _safe_int(value):
    try:
        return int(value)
    except (TypeError, ValueError):
        return 0
