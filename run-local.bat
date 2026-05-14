@echo off
echo Checking for node_modules...
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)

echo Starting FocusFlow Backend...
start /B node server.js

echo Starting FocusFlow Frontend...
echo Access the app using the Network URL shown below.
call npm run dev -- --host
pause
