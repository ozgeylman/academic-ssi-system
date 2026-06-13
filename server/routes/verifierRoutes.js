const express = require("express");
const router = express.Router();
const dbService = require("../services/dbService");
const ipfsService = require("../services/ipfsService");
const blockchainService = require("../services/blockchainService");

router.post("/verify-credential", async (req, res) => {
  try {
    const { credentialId } = req.body;

    if (!credentialId) {
      return res.status(400).json({ error: "credentialId is required" });
    }

    const metadata = dbService.getCredentialMetadata(credentialId);
    if (!metadata) {
      return res.status(404).json({ error: "Credential not found" });
    }

    const isValid = await blockchainService.verifyCredential(credentialId);
    const isRevoked = dbService.isCredentialRevoked(credentialId);
    const fullData = await ipfsService.downloadCredentialFromIPFS(metadata.cid);
    const calculatedHash = ipfsService.generateCredentialHash(fullData);
    const hashValid = calculatedHash === metadata.hash;
    const blockchainData = await blockchainService.getCredential(credentialId);
    const isExpired = blockchainData.status === "Expired";

    res.json({
      success: true,
      verification: {
        credentialId,
        valid: isValid && !isRevoked && hashValid,
        details: {
          blockchainValid: isValid,
          hashValid,
          revoked: isRevoked,
          expired: isExpired,
          issuer: metadata.issuer,
          issuedAt: metadata.issuedAt,
          expiresAt: metadata.expiresAt || blockchainData.expiresAt,
          blockchainStatus: blockchainData.status,
        },
      },
    });
  } catch (error) {
    console.error("Error verifying credential:", error);
    res.status(500).json({
      error: "Error verifying credential",
      details: error.message,
    });
  }
});

router.post("/view-shared-credential", async (req, res) => {
  try {
    const { sharedCredentialId } = req.body;

    if (!sharedCredentialId) {
      return res.status(400).json({ error: "sharedCredentialId is required" });
    }

    const sharedCred = dbService.getSharedCredential(sharedCredentialId);
    if (!sharedCred) {
      return res.status(404).json({ error: "Shared credential not found" });
    }

    const metadata = dbService.getCredentialMetadata(
      sharedCred.originalCredentialId
    );
    if (!metadata) {
      return res.status(404).json({ error: "Original credential not found" });
    }

    const fullData = await ipfsService.downloadCredentialFromIPFS(metadata.cid);
    const filteredData = {};

    sharedCred.selectedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(fullData, field)) {
        filteredData[field] = fullData[field];
      }
    });

    const isValid = await blockchainService.verifyCredential(
      sharedCred.originalCredentialId
    );
    const isRevoked = dbService.isCredentialRevoked(
      sharedCred.originalCredentialId
    );
    const blockchainData = await blockchainService.getCredential(
      sharedCred.originalCredentialId
    );
    const isExpired = blockchainData.status === "Expired";

    res.json({
      success: true,
      sharedCredentialId,
      selectively_disclosed_data: filteredData,
      verification: {
        valid: isValid && !isRevoked && !isExpired,
        revoked: isRevoked,
        expired: isExpired,
        blockchainStatus: blockchainData.status,
      },
    });
  } catch (error) {
    console.error("Error viewing shared credential:", error);
    res.status(500).json({
      error: "Error viewing shared credential",
      details: error.message,
    });
  }
});

module.exports = router;
