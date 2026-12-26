#!/bin/sh
# Mac and Linux setup. Windows: use 1-setup.bat
set -e
cd "$(dirname "$0")"
python3 -m venv .venv
.venv/bin/python -m pip install -r studio/requirements.txt
.venv/bin/python -m playwright install chromium || echo "Using your installed Chrome or Edge instead."
.venv/bin/python studio/studio.py setup
