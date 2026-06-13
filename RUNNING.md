# Running the Project

## Windows quick start

After cloning or downloading the project from GitHub, open PowerShell in the
project root and run:

```powershell
.\start.bat
```

The script starts IPFS, Hardhat, the backend, and the frontend.

## If dependencies are broken

If a `node_modules` folder exists but commands such as `hardhat` or
`react-scripts` are missing, reinstall the dependencies:

```powershell
cd blockchain
npm install --legacy-peer-deps
cd ../server
npm install
cd ../client
npm install
```

Then return to the project root and run:

```powershell
cd ..
.\start.bat
```

## IPFS note

Kubo/IPFS executable files are not committed to GitHub. On Windows,
`tools/start-ipfs-daemon.ps1` downloads Kubo automatically on first run and
creates the local `tools/ipfs-repo` folder.

