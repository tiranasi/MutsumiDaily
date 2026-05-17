from flask import Flask, jsonify, request
from flask_cors import CORS

from config import Config
from modules.picoclaw_docs import PicoclawDocs
from modules.picoclaw_status import PicoclawStatus
from modules.settings import SettingsStore
from modules.system_stats import get_cached_system_stats
from modules.weather import WeatherService


def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    store = SettingsStore(Config.DASHBOARD_DB, Config)
    weather = WeatherService(store, Config)
    docs = PicoclawDocs(Config, store)
    picoclaw = PicoclawStatus(store, Config)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "name": "MutsumiDaily"})

    @app.get("/api/system")
    def system():
        return jsonify(get_cached_system_stats())

    @app.get("/api/weather")
    def weather_current():
        return jsonify(weather.get_current())

    @app.post("/api/weather/location")
    def weather_location():
        payload = request.get_json(force=True, silent=True) or {}
        required = ["name", "latitude", "longitude"]
        missing = [key for key in required if key not in payload]
        if missing:
            return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400
        settings = store.update_settings(
            {
                "weather_location": payload["name"],
                "weather_country": payload.get("country", ""),
                "weather_latitude": float(payload["latitude"]),
                "weather_longitude": float(payload["longitude"]),
            }
        )
        return jsonify(settings)

    @app.get("/api/picoclaw/status")
    @app.get("/api/picoclaw/health")
    @app.get("/api/picoclaw/ready")
    def picoclaw_status():
        return jsonify(picoclaw.get_cached_status())

    @app.get("/api/docs")
    def list_docs():
        return jsonify({"documents": docs.list_docs()})

    @app.get("/api/docs/<doc_id>")
    def get_doc(doc_id):
        payload, status = docs.get_doc(doc_id)
        return jsonify(payload), status

    @app.get("/api/picoclaw/core")
    def picoclaw_core():
        payload, status = docs.get_doc("picoclaw_core")
        return jsonify(payload), status

    @app.get("/api/settings")
    def get_settings():
        return jsonify(store.get_settings())

    @app.post("/api/settings")
    def update_settings():
        payload = request.get_json(force=True, silent=True) or {}
        allowed = {
            "weather_location",
            "weather_country",
            "weather_latitude",
            "weather_longitude",
            "system_refresh_interval",
            "weather_refresh_interval",
            "picoclaw_core_path",
            "picoclaw_gateway_url",
            "theme",
        }
        filtered = {key: value for key, value in payload.items() if key in allowed}
        return jsonify(store.update_settings(filtered))

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host=Config.DASHBOARD_HOST, port=Config.DASHBOARD_PORT)
