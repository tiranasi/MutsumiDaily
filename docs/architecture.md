# Architecture

```text
LAN browser
  -> Caddy :80
    -> frontend-dist
    -> /api/* reverse_proxy 127.0.0.1:8000
      -> Flask backend
```

Backend modules:

- `system_stats.py`: CPU, memory, disk, network, Jetson temperature and tegrastats sampling.
- `weather.py`: Open-Meteo current weather with SQLite cache.
- `picoclaw_status.py`: `/health` and `/ready` checks against the local Picoclaw gateway.
- `picoclaw_docs.py`: whitelisted Markdown document reads only.
- `settings.py`: SQLite settings and cache store.

The first version intentionally avoids write operations against Picoclaw files.
