#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "============================================================"
echo "  HostelOS - One-Click Setup (macOS / Linux)"
echo "============================================================"

# 1. Check Node.js
if ! command -v node >/dev/null 2>&1; then
  echo "[1/5] Node.js not found. Installing..."
  if [[ "$OSTYPE" == "darwin"* ]] && command -v brew >/dev/null 2>&1; then
    brew install node
  elif command -v apt-get >/dev/null 2>&1; then
    curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
    sudo apt-get install -y nodejs
  else
    echo "Please install Node.js LTS from https://nodejs.org/ and re-run."
    exit 1
  fi
fi
echo "Node.js: $(node -v) | npm: $(npm -v)"

# 2. Check MongoDB
if ! command -v mongod >/dev/null 2>&1; then
  echo "[2/5] MongoDB not found. Installing..."
  if [[ "$OSTYPE" == "darwin"* ]] && command -v brew >/dev/null 2>&1; then
    brew tap mongodb/brew
    brew install mongodb-community
    brew services start mongodb-community || true
  else
    echo "Please install MongoDB Community Server or set MONGO_URI in server/.env"
  fi
fi

# 3. Create server/.env
if [ ! -f "$ROOT_DIR/server/.env" ] && [ -f "$ROOT_DIR/server/.env.example" ]; then
  cp "$ROOT_DIR/server/.env.example" "$ROOT_DIR/server/.env"
  echo "Created server/.env from server/.env.example"
fi

# 4. Install dependencies
echo "[3/5] Installing /server dependencies..."
cd "$ROOT_DIR/server" && npm install

echo "[4/5] Installing /client dependencies..."
cd "$ROOT_DIR/client" && npm install

# 5. Train ML model & Seed DB
echo "[5/5] Training ML model & seeding MongoDB..."
cd "$ROOT_DIR/server"
npm run train
npm run seed || echo "WARNING: Could not seed MongoDB. Start MongoDB and run 'cd server && npm run seed'."

echo "============================================================"
echo "  Setup complete! Run in 2 terminals:"
echo "  Terminal 1: cd server && npm run dev"
echo "  Terminal 2: cd client && npm run dev"
echo "============================================================"
