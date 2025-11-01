#!/bin/bash

# Savings Goal Tracker - Docker Quick Start Script

echo "🐋 Savings Goal Tracker - Docker Deployment"
echo "==========================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker is not installed"
    echo "Please install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: Docker Compose is not installed"
    echo "Please install Docker Compose from: https://docs.docker.com/compose/install/"
    exit 1
fi

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "❌ Error: Docker daemon is not running"
    echo "Please start Docker Desktop or Docker daemon"
    exit 1
fi

echo "✅ Docker is installed and running"
echo ""

# Build and start containers
echo "📦 Building and starting containers..."
docker-compose up -d --build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Success! Application is running"
    echo ""
    echo "📍 Access your app at: http://localhost:3000"
    echo ""
    echo "Useful commands:"
    echo "  View logs:      docker-compose logs -f"
    echo "  Stop app:       docker-compose down"
    echo "  Restart app:    docker-compose restart"
    echo "  Backup data:    docker cp savings-goal-tracker:/app/data/goals.json ./backup-goals.json"
    echo ""
else
    echo ""
    echo "❌ Error: Failed to start application"
    echo "Check logs with: docker-compose logs"
    exit 1
fi

