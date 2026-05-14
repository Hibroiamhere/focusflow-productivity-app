@echo off
echo.
echo === FocusFlow Auto-Start Setup ===
echo.
echo This will configure FocusFlow to start automatically when Windows starts.
echo.
pause

powershell.exe -ExecutionPolicy Bypass -File "%~dp0setup-autostart.ps1"

pause
