#!/bin/bash

# Setup script for database and backend
echo "🚀 Setting up Deposit App Database..."

# Colors for output
GREEN='\033[0.32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Starting PostgreSQL container...${NC}"
docker-compose up database -d

# Wait for database to be ready
echo -e "${BLUE}⏳ Waiting for database to be ready...${NC}"
sleep 5

# Check if database is healthy
if docker-compose ps | grep -q "deposit-app-db.*healthy"; then
    echo -e "${GREEN}✅ Database is healthy!${NC}"
else
    echo -e "${RED}⚠️  Database might not be fully ready. Checking logs...${NC}"
    docker-compose logs --tail=20 database
fi

# Navigate to backend
cd backend || exit

echo -e "${BLUE}📝 Generating Prisma Client...${NC}"
npm run prisma:generate

echo -e "${BLUE}🗄️  Pushing schema to database...${NC}"
npm run db:push

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database schema created successfully!${NC}"
    echo ""
    echo -e "${GREEN}🎉 Setup complete! You can now:${NC}"
    echo ""
    echo "  1. Start the backend:"
    echo "     cd backend && npm run start:dev"
    echo ""
    echo "  2. Start the frontend:"
    echo "     cd frontend && npm run dev"
    echo ""
    echo "  3. Visit: http://localhost:3000"
    echo ""
    echo -e "${BLUE}💡 Tip: Use 'npm run dev' from root to start both!${NC}"
else
    echo -e "${RED}❌ Error setting up database. Check the logs above.${NC}"
    exit 1
fi

