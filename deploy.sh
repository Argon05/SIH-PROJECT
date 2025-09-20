#!/bin/bash

echo "🚀 Smart Learning Platform - Deployment Script"
echo "=============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p db logs assets/icons

echo "✅ Directories created"
echo ""

# Set environment variables
echo "🔧 Setting up environment..."
export NODE_ENV=production
export PORT=${PORT:-3000}

echo "✅ Environment configured"
echo ""

# Start the application
echo "🚀 Starting Smart Learning Platform..."
echo "   Access at: http://localhost:${PORT:-3000}"
echo "   Press Ctrl+C to stop the server"
echo ""

# Start the server
node server.js
