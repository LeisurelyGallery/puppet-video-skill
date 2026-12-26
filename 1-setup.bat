@echo off
cd /d "%~dp0"
echo Setting up the puppet studio. This downloads about 1 GB and is needed only once.
where py >nul 2>nul && (py -3 -m venv .venv) || (python -m venv .venv)
if not exist .venv\Scripts\python.exe (
  echo.
  echo Python was not found. Install 64-bit Python 3.12, 3.13 or 3.14 from https://www.python.org/downloads/
  echo Tick "Add python.exe to PATH" in the installer, then run this file again.
  pause
  exit /b 1
)
.venv\Scripts\python -m pip install -r studio\requirements.txt || goto failed
.venv\Scripts\python -m playwright install chromium
.venv\Scripts\python studio\studio.py setup || goto failed
echo.
echo Ready. Drag a story file onto 2-make-video.bat to make a video.
pause
exit /b 0
:failed
echo.
echo Setup did not finish. Copy the message above to your AI and ask it to help.
pause
exit /b 1
