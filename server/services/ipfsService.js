const crypto = require("crypto");

let ipfs = null;
let ipfsApiUrl = null;

function getIPFSApiUrl() {
  if (process.env.IPFS_API_URL) {
    return process.env.IPFS_API_URL;
  }

  const host = process.env.IPFS_HOST || "127.0.0.1";
  const port = process.env.IPFS_PORT || "5001";
  const protocol = process.env.IPFS_PROTOCOL || "http";

  return `${protocol}://${host}:${port}/api/v0`;
}

async function initializeIPFS() {
  try {
    const { create } = await import("kubo-rpc-client");

    ipfsApiUrl = getIPFSApiUrl();
    ipfs = create({ url: ipfsApiUrl });

    const version = await ipfs.version();
    console.log(`IPFS Kubo connected: ${version.version} (${ipfsApiUrl})`);
    return true;
  } catch (error) {
    ipfs = null;
    console.error(
      `IPFS Kubo connection failed at ${ipfsApiUrl || getIPFSApiUrl()}:`,
      error.message
    );
    return false;
  }
}

async function uploadCredentialToIPFS(credentialData) {
  if (!ipfs) {
    throw new Error(
      `IPFS Kubo is not connected. Start Kubo with "ipfs daemon" and restart the server. API: ${getIPFSApiUrl()}`
    );
  }

  const credentialJson = JSON.stringify(credentialData, null, 2);
  const result = await ipfs.add(credentialJson);
  const cid = result.cid.toString();

  console.log(`Credential uploaded to IPFS: ${cid}`);
  return cid;
}

async function downloadCredentialFromIPFS(cid) {
  if (!ipfs) {
    throw new Error(
      `IPFS Kubo is not connected. Start Kubo with "ipfs daemon" and restart the server. API: ${getIPFSApiUrl()}`
    );
  }

  const chunks = [];

  for await (const chunk of ipfs.cat(cid)) {
    chunks.push(Buffer.from(chunk));
  }

  const credentialJson = Buffer.concat(chunks).toString("utf-8");
  return JSON.parse(credentialJson);
}

function generateCredentialHash(credentialData) {
  const jsonStr = JSON.stringify(credentialData);
  return crypto.createHash("sha256").update(jsonStr).digest("hex");
}

module.exports = {
  initializeIPFS,
  uploadCredentialToIPFS,
  downloadCredentialFromIPFS,
  generateCredentialHash,
  getIPFSApiUrl,
};
