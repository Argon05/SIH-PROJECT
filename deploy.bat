@echo off
echo 🚀 Smart Learning Platform - Deployment Script
echo ==============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    echo    Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ Node.js and npm are installed
echo.

REM Install dependencies
echo 📦 Installing dependencies...
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

REM Create necessary directories
echo 📁 Creating necessary directories...
if not exist "db" mkdir db
if not exist "logs" mkdir logs
if not exist "assets\icons" mkdir assets\icons

echo ✅ Directories created
echo.

REM Set environment variables
echo 🔧 Setting up environment...
set NODE_ENV=production
set PORT=3000

echo ✅ Environment configured
echo.

REM Start the application
echo 🚀 Starting Smart Learning Platform...
echo    Access at: http://localhost:3000
echo    Press Ctrl+C to stop the server
echo.

REM Start the server
node server.js

pause
