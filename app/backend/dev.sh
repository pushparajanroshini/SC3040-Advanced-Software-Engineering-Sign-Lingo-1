#!/bin/bash

# SignLingo Backend Development Script

echo "🚀 Starting SignLingo Backend in Development Mode..."
echo "📝 This will run the Python backend directly with hot reload"
echo "🌐 API will be available at: http://localhost:8000"
echo "📚 Documentation: http://localhost:8000/docs"
echo "----------------------------------------"

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from env.example..."
    cp env.example .env
    echo "📝 Please edit .env file with your Supabase credentials"
    echo "   Required: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY"
    echo ""
    echo "Press Enter to continue after editing .env file..."
    read
fi

# Run with development profile
docker-compose --profile dev up --build
