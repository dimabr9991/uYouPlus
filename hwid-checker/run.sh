#!/bin/bash

echo "Starting HWID Checker..."
echo

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    if ! command -v python &> /dev/null; then
        echo "Python is not installed or not in PATH."
        echo "Please install Python 3.6+ and try again."
        exit 1
    else
        PYTHON_CMD="python"
    fi
else
    PYTHON_CMD="python3"
fi

# Make the script executable
chmod +x "$0"

# Start the server
echo "Starting web server..."
$PYTHON_CMD server.py