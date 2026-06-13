const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
require("dotenv").config();

const ipfsService = require("./services/ipfsService");
const blockchainService = require("./services/blockchainService");

const issuerRoutes = require("./routes/issuerRoutes");
const holderRoutes = require("./routes/holderRoutes");
const verifierRoutes = require("./routes/verifierRoutes");

const app = express();
const PORT = process.env.SERVER_PORT || 5000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

async function startServer() {
  try {
    console.log("Starting server...\n");

    console.log("Connecting to IPFS...");
    const ipfsReady = await ipfsService.initializeIPFS();
    if (!ipfsReady) {
      console.warn(
        "IPFS is not available. Start Kubo with \"ipfs daemon\" and restart the server."
      );
    }

    console.log("Connecting to Blockchain...");
    const blockchainReady = await blockchainService.initializeBlockchain();
    if (!blockchainReady) {
      console.warn(
        "Blockchain is not available. Start Hardhat on port 8545, deploy the contract, and restart the server."
      );
    }

    console.log("\nServices initialized.\n");

    app.use("/api/issuer", issuerRoutes);
    app.use("/api/holder", holderRoutes);
    app.use("/api/verifier", verifierRoutes);

    app.get("/api/health", (req, res) => {
      res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        services: {
          server: "running",
          blockchain: blockchainReady ? "connected" : "disconnected",
          ipfs: ipfsReady ? "connected" : "disconnected",
        },
      });
    });

    app.get("/", (req, res) => {
      res.json({
        name: "Academic SSI System - Backend",
        version: "1.0.0",
        description: "Blockchain-based Academic Credential Management",
        endpoints: {
          health: "/api/health",
          issuer: "/api/issuer",
          holder: "/api/holder",
          verifier: "/api/verifier",
        },
      });
    });

    app.use((req, res) => {
      res.status(404).json({
        error: "Not Found",
        path: req.path,
      });
    });

    app.use((err, req, res, next) => {
      console.error("Error:", err.message);
      res.status(500).json({
        error: "Internal Server Error",
        message: err.message,
      });
    });

    app.listen(PORT, () => {
      console.log(`\nServer running on http://localhost:${PORT}`);
      console.log(`API root: http://localhost:${PORT}/`);
      console.log(`Health: http://localhost:${PORT}/api/health\n`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
