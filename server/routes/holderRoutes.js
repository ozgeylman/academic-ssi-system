const express = require("express");
const router = express.Router();
const dbService = require("../services/dbService");
const blockchainService = require("../services/blockchainService");

router.post("/create-wallet", async (req, res) => {
  try {
    const didInfo = dbService.createDID();

    res.status(201).json({
      success: true,
      message: "DID wallet created successfully",
      did: didInfo.did,
      address: didInfo.address,
    });
  } catch (error) {
    console.error("Error creating wallet:", error);
    res.status(500).json({
      error: "Error creating wallet",
      details: error.message,
    });
  }
});

router.get("/wallets", async (req, res) => {
  try {
    const dids = dbService.getAllDIDs();

    res.json({
      success: true,
      count: dids.length,
      wallets: dids,
    });
  } catch (error) {
    console.error("Error getting wallets:", error);
    res.status(500).json({
      error: "Error getting wallets",
      details: error.message,
    });
  }
});

router.get("/credentials/:holderDID", async (req, res) => {
  try {
    const { holderDID } = req.params;
    const credentials = dbService.getHolderCredentials(holderDID);

    const enrichedCredentials = await Promise.all(
      credentials.map(async (credential) => {
        const credentialData = dbService.getCredentialData(
          credential.credentialId
        );

        try {
          const blockchainData = await blockchainService.getCredential(
            credential.credentialId
          );

          return {
            ...credential,
            blockchain: blockchainData,
            data: credentialData,
          };
        } catch (error) {
          return {
            ...credential,
            data: credentialData,
          };
        }
      })
    );

    res.json({
      success: true,
      count: enrichedCredentials.length,
      credentials: enrichedCredentials,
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

    const credentialData = dbService.getCredentialData(credentialId);
    const blockchainData = await blockchainService.getCredential(credentialId);

    res.json({
      success: true,
      metadata,
      data: credentialData,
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

router.post("/share-credential", async (req, res) => {
  try {
    const { credentialId, holderDID, selectedFields } = req.body;

    if (!credentialId || !holderDID || !selectedFields) {
      return res.status(400).json({
        error: "credentialId, holderDID, and selectedFields are required",
      });
    }

    const metadata = dbService.getCredentialMetadata(credentialId);
    if (!metadata) {
      return res.status(404).json({ error: "Credential not found" });
    }

    const sharedCred = dbService.saveSharedCredential(
      credentialId,
      holderDID,
      selectedFields
    );

    res.status(201).json({
      success: true,
      message: "Credential shared successfully",
      sharedCredentialId: sharedCred.sharedCredentialId,
      selectedFields,
    });
  } catch (error) {
    console.error("Error sharing credential:", error);
    res.status(500).json({
      error: "Error sharing credential",
      details: error.message,
    });
  }
});

router.get("/shared-credentials/:holderDID", async (req, res) => {
  try {
    const { holderDID } = req.params;
    const sharedCredentials = dbService.getHolderSharedCredentials(holderDID);

    res.json({
      success: true,
      count: sharedCredentials.length,
      sharedCredentials,
    });
  } catch (error) {
    console.error("Error getting shared credentials:", error);
    res.status(500).json({
      error: "Error getting shared credentials",
      details: error.message,
    });
  }
});

module.exports = router;
