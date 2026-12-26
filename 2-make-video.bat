@echo off
rem Drag a story.json file onto this file, or double-click it and type the path.
set "STORY=%~1"
if not defined STORY set /p "STORY=Story file (press Enter for the example): "
if not defined STORY set "STORY=%~dp0studio\stories\nachiketa.json"
set "STORY=%STORY:"=%"
"%~dp0.venv\Scripts\python" "%~dp0studio\studio.py" preview "%STORY%" || goto done
"%~dp0.venv\Scripts\python" "%~dp0studio\studio.py" render "%STORY%" || goto done
start "" "%~dp0studio\out"
:done
pause
