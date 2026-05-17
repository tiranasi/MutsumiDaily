from datetime import datetime, timezone
from urllib.parse import urlencode
from urllib.request import urlopen
import json


WEATHER_CODES = {
    0: "Clear",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Cloudy",
    45: "Fog",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Dense Drizzle",
    61: "Light Rain",
    63: "Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Rain Showers",
    82: "Violent Showers",
    95: "Thunderstorm",
}

CURRENT_FIELDS = [
    "temperature_2m",
    "relative_humidity_2m",
    "apparent_temperature",
    "precipitation_probability",
    "precipitation",
    "weather_code",
    "surface_pressure",
    "cloud_cover",
    "visibility",
    "uv_index",
    "wind_speed_10m",
    "wind_direction_10m",
]

HOURLY_FIELDS = [
    "temperature_2m",
    "apparent_temperature",
    "precipitation_probability",
    "precipitation",
]

DAILY_FIELDS = [
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "apparent_temperature_max",
    "apparent_temperature_min",
    "precipitation_sum",
    "precipitation_probability_max",
    "uv_index_max",
    "sunrise",
    "sunset",
]


def _parse_iso(value):
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (AttributeError, ValueError):
        return None


class WeatherService:
    def __init__(self, store, config):
        self.store = store
        self.config = config

    def _location_from_settings(self):
        settings = self.store.get_settings()
        return {
            "name": settings.get("weather_location", self.config.WEATHER_DEFAULT_NAME),
            "country": settings.get("weather_country", self.config.WEATHER_DEFAULT_COUNTRY),
            "latitude": float(settings.get("weather_latitude", self.config.WEATHER_DEFAULT_LAT)),
            "longitude": float(settings.get("weather_longitude", self.config.WEATHER_DEFAULT_LON)),
        }

    def _cache_key(self, location):
        return f"{location['latitude']:.4f},{location['longitude']:.4f}"

    def get_current(self):
        location = self._location_from_settings()
        key = self._cache_key(location)
        cached = self.store.get_weather_cache(key)
        now = datetime.now(timezone.utc)
        ttl_seconds = self.config.WEATHER_CACHE_TTL_MINUTES * 60

        if cached:
            cached_at = _parse_iso(cached["updated_at"])
            if cached_at and (now - cached_at).total_seconds() < ttl_seconds:
                data = cached["data"]
                data["cache"] = {"hit": True, "stale": False}
                return data

        try:
            data = self._fetch(location)
            data["updated_at"] = now.isoformat()
            data["cache_ttl_minutes"] = self.config.WEATHER_CACHE_TTL_MINUTES
            self.store.set_weather_cache(key, data)
            data["cache"] = {"hit": False, "stale": False}
            return data
        except Exception as exc:  # pragma: no cover - network dependent
            if cached:
                data = cached["data"]
                data["cache"] = {"hit": True, "stale": True, "error": str(exc)}
                return data
            return {
                "location": location,
                "current": None,
                "updated_at": now.isoformat(),
                "cache_ttl_minutes": self.config.WEATHER_CACHE_TTL_MINUTES,
                "error": str(exc),
                "cache": {"hit": False, "stale": True},
            }

    def _fetch(self, location):
        query = urlencode(
            {
                "latitude": location["latitude"],
                "longitude": location["longitude"],
                "current": ",".join(CURRENT_FIELDS),
                "hourly": ",".join(HOURLY_FIELDS),
                "daily": ",".join(DAILY_FIELDS),
                "timezone": "auto",
                "forecast_days": 7,
                "forecast_hours": 24,
            }
        )
        url = f"https://api.open-meteo.com/v1/forecast?{query}"
        with urlopen(url, timeout=8) as response:
            payload = json.loads(response.read().decode("utf-8"))

        current = payload.get("current", {})
        code = current.get("weather_code")
        current_units = payload.get("current_units", {})
        return {
            "location": location,
            "current": {
                "temperature": current.get("temperature_2m"),
                "apparent_temperature": current.get("apparent_temperature"),
                "weather": WEATHER_CODES.get(code, f"Code {code}"),
                "weather_code": code,
                "precipitation_probability": current.get("precipitation_probability"),
                "precipitation": current.get("precipitation"),
                "surface_pressure": current.get("surface_pressure"),
                "cloud_cover": current.get("cloud_cover"),
                "visibility": current.get("visibility"),
                "visibility_km": _meters_to_km(current.get("visibility")),
                "uv_index": current.get("uv_index"),
                "wind_speed": current.get("wind_speed_10m"),
                "wind_direction": current.get("wind_direction_10m"),
                "humidity": current.get("relative_humidity_2m"),
                "time": current.get("time"),
            },
            "units": {
                "temperature": current_units.get("temperature_2m", "°C"),
                "apparent_temperature": current_units.get("apparent_temperature", "°C"),
                "precipitation_probability": current_units.get("precipitation_probability", "%"),
                "precipitation": current_units.get("precipitation", "mm"),
                "surface_pressure": current_units.get("surface_pressure", "hPa"),
                "cloud_cover": current_units.get("cloud_cover", "%"),
                "visibility": current_units.get("visibility", "m"),
                "uv_index": current_units.get("uv_index", ""),
                "wind_speed": current_units.get("wind_speed_10m", "km/h"),
                "humidity": current_units.get("relative_humidity_2m", "%"),
            },
            "hourly_24": _build_hourly(payload.get("hourly", {})),
            "daily_7": _build_daily(payload.get("daily", {})),
            "source": "Open-Meteo",
        }


def _meters_to_km(value):
    if value is None:
        return None
    try:
        return round(float(value) / 1000, 1)
    except (TypeError, ValueError):
        return None


def _build_hourly(hourly):
    times = hourly.get("time", [])
    rows = []
    for index, time in enumerate(times[:24]):
        rows.append(
            {
                "time": time,
                "temperature": _item(hourly, "temperature_2m", index),
                "apparent_temperature": _item(hourly, "apparent_temperature", index),
                "precipitation_probability": _item(hourly, "precipitation_probability", index),
                "precipitation": _item(hourly, "precipitation", index),
            }
        )
    return rows


def _build_daily(daily):
    times = daily.get("time", [])
    rows = []
    for index, date in enumerate(times[:7]):
        code = _item(daily, "weather_code", index)
        rows.append(
            {
                "date": date,
                "weather": WEATHER_CODES.get(code, f"Code {code}") if code is not None else "Unknown",
                "weather_code": code,
                "temperature_max": _item(daily, "temperature_2m_max", index),
                "temperature_min": _item(daily, "temperature_2m_min", index),
                "apparent_temperature_max": _item(daily, "apparent_temperature_max", index),
                "apparent_temperature_min": _item(daily, "apparent_temperature_min", index),
                "precipitation_sum": _item(daily, "precipitation_sum", index),
                "precipitation_probability_max": _item(daily, "precipitation_probability_max", index),
                "uv_index_max": _item(daily, "uv_index_max", index),
                "sunrise": _item(daily, "sunrise", index),
                "sunset": _item(daily, "sunset", index),
            }
        )
    return rows


def _item(mapping, key, index):
    values = mapping.get(key, [])
    if index >= len(values):
        return None
    return values[index]
