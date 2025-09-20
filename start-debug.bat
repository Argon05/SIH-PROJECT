@echo off
echo Starting Smart Learning Platform with Debug Mode...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo.
echo Starting server...
echo The application will be available at:
echo   Main App: http://localhost:3000
echo   Debug Tool: http://localhost:3000/debug.html
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the server
node server.js

pause
