#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/mnt/sd64/projects/MutsumiDaily"

cd "$PROJECT_DIR/backend"
python3 -m venv venv
. venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

sudo cp "$PROJECT_DIR/deploy/mutsumi-daily.service" /etc/systemd/system/mutsumi-daily.service
sudo systemctl daemon-reload
sudo systemctl enable mutsumi-daily
sudo systemctl restart mutsumi-daily
sudo systemctl status mutsumi-daily --no-pager
