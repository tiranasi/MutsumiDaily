# MutsumiDaily

MutsumiDaily is a lightweight local dashboard for `sakiko-nano`, designed for deployment on:

```text
/mnt/sd64/projects/MutsumiDaily
```

It uses a static React/Vite frontend and a Flask backend API.

## Local Development

Backend:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Nano Deployment Shape

```text
/mnt/sd64/projects/MutsumiDaily/
  backend/
  frontend-dist/
  deploy/
```

The backend listens on `127.0.0.1:8000`; Caddy serves `frontend-dist` and proxies `/api/*`.
