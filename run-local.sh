#!/bin/bash

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

echo "Starting FocusFlow Backend..."
node server.js &
BACKEND_PID=$!

echo "Starting FocusFlow Frontend..."
echo "Access the app using the Network URL shown below."
npm run dev -- --host

# Cleanup on exit
kill $BACKEND_PID
