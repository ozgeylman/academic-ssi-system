@echo off
REM Academic SSI System - Başlangıç Script'i (Windows)

echo.
echo ========================================
echo  Academic SSI System
echo  Self-Sovereign Identity + Blockchain
echo ========================================
echo.

REM Renk ayarları
color 0E

echo [1/4] Checking prerequisites...
where node >nul 2>nul
if errorlevel 1 (
    echo Error: Node.js not found. Please install Node.js first.
    pause
    exit /b 1
)

netstat -ano | findstr ":5001" >nul 2>nul
if errorlevel 1 (
    echo [*] Starting local IPFS Kubo daemon...
    start "IPFS Kubo Daemon" powershell -ExecutionPolicy Bypass -File "%cd%\tools\start-ipfs-daemon.ps1"
    timeout /t 8 /nobreak
) else (
    echo [*] IPFS Kubo API appears to be running on port 5001
)

REM Klasörleri kontrol et
if not exist "blockchain\node_modules\.bin\hardhat.cmd" (
    echo [2/4] Installing or repairing blockchain dependencies...
    cd blockchain
    call npm install --legacy-peer-deps
    cd ..
) else (
    echo [2/4] Blockchain dependencies already installed
)

if not exist "server\node_modules\express" (
    echo [3/4] Installing or repairing server dependencies...
    cd server
    call npm install
    cd ..
) else (
    echo [3/4] Server dependencies already installed
)

if not exist "client\node_modules\.bin\react-scripts.cmd" (
    echo [4/4] Installing or repairing client dependencies...
    cd client
    call npm install
    cd ..
) else (
    echo [4/4] Client dependencies already installed
)

echo.
echo ========================================
echo  Deployment & Starting Services
echo ========================================
echo.

REM Blockchain deployment
echo [*] Starting Hardhat local network and deploying...
cd blockchain
start "Hardhat Network" cmd /k "npm run node"
timeout /t 5 /nobreak

REM Deploy contract
echo [*] Deploying smart contract...
call npm run deploy

cd ..

REM Backend sunucusu başlat
echo [*] Starting backend server...
cd server
start "Backend Server" cmd /k "npm start"
cd ..

timeout /t 3 /nobreak

REM Frontend başlat
echo [*] Starting frontend...
cd client
start "Frontend" cmd /k "npm start"
cd ..

echo.
echo ========================================
echo  All services starting!
echo ========================================
echo.
echo Browser should open automatically...
echo If not, visit: http://localhost:3000
echo.
echo Backend: http://localhost:5000
echo Health Check: http://localhost:5000/api/health
echo.
echo Press Ctrl+C in any window to stop services
echo.
pause
