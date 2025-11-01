#!/bin/bash

echo "📦 Packaging Savings Goal Tracker for sharing..."
echo ""

# Get the directory name
APP_NAME="savings-goal-tracker-app"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "Choose packaging method:"
echo "1) Source Code Package (Smallest, requires build)"
echo "2) Docker Image (Largest, instant run)"
echo "3) Both"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
  1|3)
    echo ""
    echo "📦 Creating source code package..."
    tar -czf "${APP_NAME}_source_${TIMESTAMP}.tar.gz" \
      --exclude='node_modules' \
      --exclude='.next' \
      --exclude='.git' \
      --exclude='data' \
      --exclude='*.log' \
      --exclude='*.tar.gz' \
      .
    
    if [ $? -eq 0 ]; then
      SIZE=$(du -h "${APP_NAME}_source_${TIMESTAMP}.tar.gz" | cut -f1)
      echo "✅ Source code package created: ${APP_NAME}_source_${TIMESTAMP}.tar.gz (${SIZE})"
    else
      echo "❌ Failed to create source package"
    fi
    ;;
esac

case $choice in
  2|3)
    echo ""
    echo "🐋 Exporting Docker image..."
    docker save savings-goal-tracker:latest | gzip > "${APP_NAME}_image_${TIMESTAMP}.tar.gz"
    
    if [ $? -eq 0 ]; then
      SIZE=$(du -h "${APP_NAME}_image_${TIMESTAMP}.tar.gz" | cut -f1)
      echo "✅ Docker image exported: ${APP_NAME}_image_${TIMESTAMP}.tar.gz (${SIZE})"
    else
      echo "❌ Failed to export Docker image"
    fi
    ;;
esac

echo ""
echo "📄 Creating setup instructions..."
cat > SETUP-FOR-FRIEND.md << 'EOF'
# 🚀 Quick Setup - Savings Goal Tracker

## Prerequisites
- Install Docker Desktop: https://www.docker.com/products/docker-desktop
- Make sure Docker is running

## Setup Steps

### If you received SOURCE CODE (.tar.gz with "source"):

1. **Extract the archive**
   ```bash
   tar -xzf savings-goal-tracker-app_source_*.tar.gz
   cd deposit-app
   ```

2. **Run with Docker**
   ```bash
   docker-compose up -d
   ```
   This will take 5-10 minutes on first run (building the app)

3. **Access the app**
   - Open browser: http://localhost:5050

### If you received DOCKER IMAGE (.tar.gz with "image"):

1. **Load the Docker image**
   ```bash
   gunzip -c savings-goal-tracker-app_image_*.tar.gz | docker load
   ```

2. **Create docker-compose.yml** (create this file):
   ```yaml
   services:
     savings-tracker:
       image: savings-goal-tracker:latest
       container_name: savings-goal-tracker
       ports:
         - "5050:3000"
       volumes:
         - savings-data:/app/data
       restart: unless-stopped

   volumes:
     savings-data:
   ```

3. **Run the container**
   ```bash
   docker-compose up -d
   ```

4. **Access the app**
   - Open browser: http://localhost:5050

## Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop the app
docker-compose down

# Restart the app
docker-compose restart

# Check if it's running
docker ps

# Backup your data
docker cp savings-goal-tracker:/app/data/goals.json ./my-goals-backup.json

# Restore data
docker cp ./my-goals-backup.json savings-goal-tracker:/app/data/goals.json
docker-compose restart
```

## Features

- ✅ Create and track multiple savings goals
- ✅ Record deposits with dates
- ✅ Real-time progress tracking
- ✅ Multi-language support (English, French, Arabic)
- ✅ Dark/Light theme
- ✅ All data persists in Docker volumes

## Troubleshooting

**Port 5050 already in use?**
Edit `docker-compose.yml` and change `5050:3000` to `XXXX:3000` (use any port)

**Can't access the app?**
```bash
# Check container status
docker ps

# Check logs for errors
docker-compose logs
```

**Data not saving?**
Make sure the Docker volume exists:
```bash
docker volume ls | grep savings
```

## Need Help?

Check the full documentation in README.md or DOCKER.md files.

Enjoy tracking your savings goals! 💰
EOF

echo "✅ Setup instructions created: SETUP-FOR-FRIEND.md"

echo ""
echo "✅ Packaging complete!"
echo ""
echo "📦 Files to send to your friend:"
case $choice in
  1)
    echo "  1. ${APP_NAME}_source_${TIMESTAMP}.tar.gz"
    echo "  2. SETUP-FOR-FRIEND.md"
    ;;
  2)
    echo "  1. ${APP_NAME}_image_${TIMESTAMP}.tar.gz"
    echo "  2. SETUP-FOR-FRIEND.md"
    echo "  3. docker-compose.yml"
    ;;
  3)
    echo "  1. ${APP_NAME}_source_${TIMESTAMP}.tar.gz (for developers)"
    echo "  2. ${APP_NAME}_image_${TIMESTAMP}.tar.gz (for quick setup)"
    echo "  3. SETUP-FOR-FRIEND.md"
    echo "  4. docker-compose.yml (if using image)"
    ;;
esac

echo ""
echo "💡 Tip: You can also push to Docker Hub for easier sharing!"
echo "   docker tag savings-goal-tracker:latest YOUR_USERNAME/savings-tracker"
echo "   docker push YOUR_USERNAME/savings-tracker:latest"
echo ""

