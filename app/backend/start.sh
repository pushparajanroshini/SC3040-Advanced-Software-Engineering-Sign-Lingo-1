#!/bin/bash

# SignLingo Backend Startup Script

echo "🚀 Starting SignLingo Backend API..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from .env.example..."
    cp .env.example .env
    echo "📝 Please edit .env file with your Supabase credentials"
    echo "   Required: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY"
    exit 1
fi

# Check if running in Docker
if [ -f /.dockerenv ]; then
    echo "🐳 Running in Docker container"
    uvicorn main:app --host 0.0.0.0 --port 8000
else
    echo "💻 Running locally"
    echo "📚 API Documentation: http://localhost:8000/docs"
    echo "🌐 API Base URL: http://localhost:8000"
    echo "----------------------------------------"
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
fi
