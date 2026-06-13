const express = require("express");
const router = express.Router();
const ipfsService = require("../services/ipfsService");
const dbService = require("../services/dbService");
const blockchainService = require("../services/blockchainService");

function defaultExpiresAt() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 5);
  return date.toISOString();
}

function isExpired(expiresAt) {
  return Boolean(expiresAt) && new Date(expiresAt).getTime() <= Date.now();
}

function withComputedStatus(credential) {
  if (dbService.isCredentialRevoked(credential.credentialId)) {
    return { ...credential, status: "revoked" };
  }

  if (isExpired(credential.expiresAt)) {
    return { ...credential, status: "expired" };
  }

  return credential;
}

router.post("/create-credential", async (req, res) => {
  try {
    const { studentName, department, degree, graduationYear, gpa, holderDID } =
      req.body;
    const expiresAt = req.body.expiresAt || defaultExpiresAt();
    const expiresAtDate = new Date(expiresAt);

    if (
      !studentName ||
      !department ||
      !degree ||
      !graduationYear ||
      !gpa ||
      !holderDID
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (Number.isNaN(expiresAtDate.getTime()) || expiresAtDate <= new Date()) {
      return res.status(400).json({
        error: "expiresAt must be a valid future date",
      });
    }

    const issuerAddress = await blockchainService.getSignerAddress();
    const credentialId = `cred_${Date.now()}`;
    const credentialData = {
      credentialId,
      issuer: "ABC University",
      issuerAddress,
      holder: holderDID,
      studentName,
      department,
      degree,
      graduationYear,
      gpa,
      issuedAt: new Date().toISOString(),
      expiresAt: expiresAtDate.toISOString(),
    };

    const hash = ipfsService.generateCredentialHash(credentialData);
    const cid = await ipfsService.uploadCredentialToIPFS(credentialData);

    await blockchainService.issueCredential({
      credentialId,
      cid,
      hash,
      holderDID,
      expiresAt: Math.floor(expiresAtDate.getTime() / 1000),
    });

    dbService.saveCredentialMetadata({
      credentialId,
      cid,
      hash,
      issuer: credentialData.issuer,
      holderDID,
      issuerAddress,
      expiresAt: credentialData.expiresAt,
      fullData: credentialData,
    });

    res.status(201).json({
      success: true,
      message: "Credential created successfully",
      credentialId,
      cid,
      hash,
      expiresAt: credentialData.expiresAt,
    });
  } catch (error) {
    console.error("Error creating credential:", error);
    res.status(500).json({
      error: "Error creating credential",
      details: error.message,
    });
  }
});

router.get("/credentials", async (req, res) => {
  try {
    const issuerAddress = await blockchainService.getSignerAddress();
    const credentials = dbService
      .getIssuerCredentials(issuerAddress)
      .map(withComputedStatus);

    res.json({
      success: true,
      count: credentials.length,
      credentials,
    });
  } catch (error) {
    console.error("Error getting credentials:", error);
    res.status(500).json({
      error: "Error getting credentials",
      details: error.message,
    });
  }
});

router.get("/credential/:credentialId", async (req, res) => {
  try {
    const { credentialId } = req.params;
    const metadata = dbService.getCredentialMetadata(credentialId);

    if (!metadata) {
      return res.status(404).json({ error: "Credential not found" });
    }

    const fullData = await ipfsService.downloadCredentialFromIPFS(metadata.cid);
    const blockchainData = await blockchainService.getCredential(credentialId);

    res.json({
      success: true,
      metadata,
      data: fullData,
      blockchain: blockchainData,
    });
  } catch (error) {
    console.error("Error getting credential:", error);
    res.status(500).json({
      error: "Error getting credential",
      details: error.message,
    });
  }
});

router.post("/revoke-credential/:credentialId", async (req, res) => {
  try {
    const { credentialId } = req.params;
    const metadata = dbService.getCredentialMetadata(credentialId);

    if (!metadata) {
      return res.status(404).json({ error: "Credential not found" });
    }

    await blockchainService.revokeCredential(credentialId);

    const issuerAddress = await blockchainService.getSignerAddress();
    dbService.addRevocation(credentialId, issuerAddress);

    res.json({
      success: true,
      message: "Credential revoked successfully",
      credentialId,
    });
  } catch (error) {
    console.error("Error revoking credential:", error);
    res.status(500).json({
      error: "Error revoking credential",
      details: error.message,
    });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const issuerAddress = await blockchainService.getSignerAddress();
    const allCredentials = dbService.getIssuerCredentials(issuerAddress);
    const revoked = allCredentials.filter((credential) =>
      dbService.isCredentialRevoked(credential.credentialId)
    ).length;
    const expired = allCredentials.filter(
      (credential) =>
        !dbService.isCredentialRevoked(credential.credentialId) &&
        isExpired(credential.expiresAt)
    ).length;

    res.json({
      success: true,
      stats: {
        totalCredentials: allCredentials.length,
        activeCredentials: allCredentials.length - revoked - expired,
        revokedCredentials: revoked,
        expiredCredentials: expired,
      },
    });
  } catch (error) {
    console.error("Error getting stats:", error);
    res.status(500).json({
      error: "Error getting stats",
      details: error.message,
    });
  }
});

module.exports = router;
