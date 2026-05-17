from pathlib import Path
import os


BASE_DIR = Path(__file__).resolve().parent


def _int_env(name, default):
    try:
        return int(os.getenv(name, str(default)))
    except ValueError:
        return default


def _float_env(name, default):
    try:
        return float(os.getenv(name, str(default)))
    except ValueError:
        return default


class Config:
    DASHBOARD_HOST = os.getenv("DASHBOARD_HOST", "127.0.0.1")
    DASHBOARD_PORT = _int_env("DASHBOARD_PORT", 8000)
    DASHBOARD_DB = Path(os.getenv("DASHBOARD_DB", str(BASE_DIR / "data" / "dashboard.db")))

    PICOCLAW_BASE_DIR = Path(os.getenv("PICOCLAW_BASE_DIR", "/mnt/sd64/projects/picoclaw"))
    PICOCLAW_CORE_MD = Path(os.getenv("PICOCLAW_CORE_MD", "/mnt/sd64/projects/picoclaw/home/workspace/AGENT.md"))
    PICOCLAW_GATEWAY_URL = os.getenv("PICOCLAW_GATEWAY_URL", "http://127.0.0.1:18790")

    WEATHER_DEFAULT_NAME = os.getenv("WEATHER_DEFAULT_NAME", "Suzhou")
    WEATHER_DEFAULT_COUNTRY = os.getenv("WEATHER_DEFAULT_COUNTRY", "CN")
    WEATHER_DEFAULT_LAT = _float_env("WEATHER_DEFAULT_LAT", 31.2989)
    WEATHER_DEFAULT_LON = _float_env("WEATHER_DEFAULT_LON", 120.5853)
    WEATHER_CACHE_TTL_MINUTES = _int_env("WEATHER_CACHE_TTL_MINUTES", 30)

    SYSTEM_REFRESH_INTERVAL_MS = _int_env("SYSTEM_REFRESH_INTERVAL_MS", 1000)
    WEATHER_REFRESH_INTERVAL_MS = _int_env("WEATHER_REFRESH_INTERVAL_MS", 1800000)
