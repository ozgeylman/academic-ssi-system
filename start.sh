#!/bin/bash
# Academic SSI System - Başlangıç Script'i (Linux/Mac)

echo ""
echo "========================================"
echo "  Academic SSI System"
echo "  Self-Sovereign Identity + Blockchain"
echo "========================================"
echo ""

# Node.js kontrol et
if ! command -v node &> /dev/null; then
    echo "Error: Node.js not found. Please install Node.js first."
    exit 1
fi

# IPFS kontrol et
if ! command -v ipfs &> /dev/null; then
    echo "Warning: IPFS not found in PATH."
    echo "Please ensure IPFS daemon is running separately:"
    echo "  ipfs daemon"
    echo ""
else
    if ipfs id >/dev/null 2>&1; then
        echo "[*] IPFS Kubo daemon is already running"
    else
        echo "[*] Starting IPFS Kubo daemon..."
        ipfs daemon &
        IPFS_PID=$!
        sleep 5
    fi
fi

# Blockchain bağımlılıkları
if [ ! -x "blockchain/node_modules/.bin/hardhat" ]; then
    echo "[2/4] Installing or repairing blockchain dependencies..."
    cd blockchain
    npm install
    cd ..
else
    echo "[2/4] Blockchain dependencies already installed"
fi

# Server bağımlılıkları
if [ ! -d "server/node_modules/express" ]; then
    echo "[3/4] Installing or repairing server dependencies..."
    cd server
    npm install
    cd ..
else
    echo "[3/4] Server dependencies already installed"
fi

# Client bağımlılıkları
if [ ! -x "client/node_modules/.bin/react-scripts" ]; then
    echo "[4/4] Installing or repairing client dependencies..."
    cd client
    npm install
    cd ..
else
    echo "[4/4] Client dependencies already installed"
fi

echo ""
echo "========================================"
echo "  Deployment & Starting Services"
echo "========================================"
echo ""

# Blockchain node başlat
echo "[*] Starting Hardhat local network..."
cd blockchain
npm run node &
HARDHAT_PID=$!
sleep 5

# Smart contract deploy
echo "[*] Deploying smart contract..."
npm run deploy
cd ..

# Backend sunucusu başlat
echo "[*] Starting backend server..."
cd server
npm start &
SERVER_PID=$!
sleep 3
cd ..

# Frontend başlat
echo "[*] Starting frontend..."
cd client
npm start &
CLIENT_PID=$!
cd ..

echo ""
echo "========================================"
echo "  All services starting!"
echo "========================================"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:5000"
echo "Health Check: http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Servisleri izle
wait

# Temizleme
kill $HARDHAT_PID $SERVER_PID $CLIENT_PID $IPFS_PID 2>/dev/null
