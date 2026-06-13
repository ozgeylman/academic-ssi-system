const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

let provider = null;
let signer = null;
let contract = null;

const statusLabels = ["Active", "Revoked", "Expired"];

function getRpcUrl() {
  return process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545";
}

function loadDeployment() {
  const deploymentPath = path.join(__dirname, "../data/deployment.json");

  if (!fs.existsSync(deploymentPath)) {
    throw new Error(
      `Deployment file not found: ${deploymentPath}. Run "npm run deploy" in the blockchain folder.`
    );
  }

  return JSON.parse(fs.readFileSync(deploymentPath, "utf-8"));
}

function loadAbi() {
  const artifactPath = path.join(
    __dirname,
    "../../blockchain/artifacts/contracts/AcademicCredential.sol/AcademicCredential.json"
  );

  if (!fs.existsSync(artifactPath)) {
    throw new Error(
      `Contract artifact not found: ${artifactPath}. Run "npm run compile" in the blockchain folder.`
    );
  }

  return JSON.parse(fs.readFileSync(artifactPath, "utf-8")).abi;
}

function normalizeCredential(rawCredential) {
  const rawStatus = Number(rawCredential.status);
  const expiresAt = Number(rawCredential.expiresAt || 0);
  const isExpired =
    rawStatus === 0 && expiresAt > 0 && Math.floor(Date.now() / 1000) > expiresAt;
  const status = isExpired ? 2 : rawStatus;

  return {
    credentialId: rawCredential.credentialId,
    cid: rawCredential.cid,
    hash: rawCredential.credentialHash,
    issuer: rawCredential.issuer,
    holderDID: rawCredential.holderDID,
    issuedAt: Number(rawCredential.issuedAt),
    expiresAt,
    revokedAt: Number(rawCredential.revokedAt),
    status: statusLabels[status] || "Unknown",
  };
}

async function initializeBlockchain() {
  try {
    const deployment = loadDeployment();
    const abi = loadAbi();

    provider = new ethers.JsonRpcProvider(getRpcUrl());
    await provider.getNetwork();

    signer = await provider.getSigner(0);
    contract = new ethers.Contract(deployment.contractAddress, abi, signer);

    const code = await provider.getCode(deployment.contractAddress);
    if (code === "0x") {
      throw new Error(
        `No contract code found at ${deployment.contractAddress}. Redeploy the contract.`
      );
    }

    console.log(
      `Blockchain connected: ${deployment.contractName} at ${deployment.contractAddress}`
    );
    return true;
  } catch (error) {
    provider = null;
    signer = null;
    contract = null;
    console.error("Blockchain connection failed:", error.message);
    return false;
  }
}

function ensureContract() {
  if (!contract) {
    throw new Error(
      `Blockchain is not connected. Start Hardhat with "npm run node", deploy the contract, and restart the server. RPC: ${getRpcUrl()}`
    );
  }
}

async function issueCredential(argsOrCredentialId, cid, hash, holderDID) {
  ensureContract();

  const credential =
    typeof argsOrCredentialId === "object"
      ? argsOrCredentialId
      : {
          credentialId: argsOrCredentialId,
          cid,
          hash,
          holderDID,
          expiresAt: Math.floor(Date.now() / 1000) + 5 * 365 * 24 * 60 * 60,
        };

  if (!credential.expiresAt) {
    credential.expiresAt = Math.floor(Date.now() / 1000) + 5 * 365 * 24 * 60 * 60;
  }

  const tx = await contract.issueCredential(
    credential.credentialId,
    credential.cid,
    credential.hash,
    credential.holderDID,
    credential.expiresAt
  );
  const receipt = await tx.wait();

  console.log(`Credential issued on blockchain: ${receipt.hash}`);
  return {
    transactionHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

async function verifyCredential(credentialId) {
  ensureContract();
  return contract.verifyCredential.staticCall(credentialId);
}

async function revokeCredential(credentialId) {
  ensureContract();

  const tx = await contract.revokeCredential(credentialId);
  const receipt = await tx.wait();

  console.log(`Credential revoked on blockchain: ${receipt.hash}`);
  return {
    transactionHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

async function getCredential(credentialId) {
  ensureContract();
  const rawCredential = await contract.getCredential(credentialId);
  return normalizeCredential(rawCredential);
}

async function getSignerAddress() {
  if (!signer) {
    throw new Error("Blockchain signer is not available.");
  }

  return signer.getAddress();
}

module.exports = {
  initializeBlockchain,
  issueCredential,
  verifyCredential,
  revokeCredential,
  getCredential,
  getSignerAddress,
};
