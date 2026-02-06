#!/bin/bash

echo "Starting SquadUP Backend..."
echo ""

# Check if MongoDB is running
if ! mongosh --eval "db.version()" > /dev/null 2>&1; then
    echo "⚠️  MongoDB is not running!"
    echo "Please start MongoDB first:"
    echo "  macOS: brew services start mongodb-community"
    echo "  Linux: sudo systemctl start mongod"
    exit 1
fi

echo "✅ MongoDB is running"
echo ""

# Check if port 5000 is in use
if lsof -ti:5000 > /dev/null 2>&1; then
    echo "⚠️  Port 5000 is already in use"
    echo "Killing process on port 5000..."
    lsof -ti:5000 | xargs kill -9
    sleep 2
fi

echo "Starting backend server..."
echo ""

# Start the server
npm run dev

