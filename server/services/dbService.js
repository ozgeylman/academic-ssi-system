const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const dbPath = path.join(__dirname, "../data/local_db.json");

const defaultDB = {
  dids: [],
  credentials: [],
  credentialData: [],
  sharedCredentials: [],
  revocations: [],
};

function loadDB() {
  try {
    if (!fs.existsSync(dbPath)) {
      saveDB(defaultDB);
      return defaultDB;
    }

    const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
    let changed = false;

    Object.keys(defaultDB).forEach((key) => {
      if (!Array.isArray(db[key])) {
        db[key] = [];
        changed = true;
      }
    });

    if (changed) {
      saveDB(db);
    }

    return db;
  } catch (error) {
    console.error("Error loading DB:", error.message);
    return defaultDB;
  }
}

function saveDB(db) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error saving DB:", error.message);
    return false;
  }
}

function createDID() {
  const ethers = require("ethers");
  const db = loadDB();
  const wallet = ethers.Wallet.createRandom();
  const did = `did:eth:${wallet.address}`;

  const didRecord = {
    id: crypto.randomUUID(),
    did,
    address: wallet.address,
    publicKey: wallet.publicKey,
    createdAt: new Date().toISOString(),
  };

  db.dids.push(didRecord);
  saveDB(db);

  console.log("DID created:", did);

  return {
    did: didRecord.did,
    address: didRecord.address,
  };
}

function getAllDIDs() {
  const db = loadDB();
  return db.dids.map((record) => ({
    did: record.did,
    address: record.address,
    createdAt: record.createdAt,
  }));
}

function saveCredentialMetadata(credentialData) {
  const db = loadDB();
  const metadata = {
    id: crypto.randomUUID(),
    credentialId: credentialData.credentialId,
    cid: credentialData.cid,
    hash: credentialData.hash,
    issuer: credentialData.issuer,
    holderDID: credentialData.holderDID,
    issuerAddress: credentialData.issuerAddress,
    issuedAt: new Date().toISOString(),
    expiresAt: credentialData.expiresAt,
    status: "active",
  };

  db.credentials.push(metadata);

  if (credentialData.fullData) {
    db.credentialData.push({
      id: crypto.randomUUID(),
      credentialId: credentialData.credentialId,
      holderDID: credentialData.holderDID,
      issuerAddress: credentialData.issuerAddress,
      studentName: credentialData.fullData.studentName,
      department: credentialData.fullData.department,
      degree: credentialData.fullData.degree,
      graduationYear: credentialData.fullData.graduationYear,
      gpa: credentialData.fullData.gpa,
      issuedAt: new Date().toISOString(),
      expiresAt: credentialData.fullData.expiresAt,
    });
  }

  saveDB(db);
  console.log("Credential metadata saved:", credentialData.credentialId);

  return metadata;
}

function getCredentialMetadata(credentialId) {
  const db = loadDB();
  return db.credentials.find((credential) => credential.credentialId === credentialId);
}

function getCredentialData(credentialId) {
  const db = loadDB();
  return db.credentialData.find((credential) => credential.credentialId === credentialId);
}

function getIssuerCredentials(issuerAddress) {
  const db = loadDB();
  return db.credentials.filter((credential) => credential.issuerAddress === issuerAddress);
}

function getHolderCredentials(holderDID) {
  const db = loadDB();
  return db.credentials.filter((credential) => credential.holderDID === holderDID);
}

function saveSharedCredential(credentialId, holderDID, selectedFields) {
  const db = loadDB();
  const sharedCred = {
    id: crypto.randomUUID(),
    sharedCredentialId: `shared_${credentialId}_${Date.now()}`,
    originalCredentialId: credentialId,
    holderDID,
    selectedFields,
    sharedAt: new Date().toISOString(),
  };

  db.sharedCredentials.push(sharedCred);
  saveDB(db);

  console.log("Shared credential saved:", sharedCred.sharedCredentialId);

  return sharedCred;
}

function getSharedCredential(sharedCredentialId) {
  const db = loadDB();
  return db.sharedCredentials.find(
    (sharedCredential) => sharedCredential.sharedCredentialId === sharedCredentialId
  );
}

function getHolderSharedCredentials(holderDID) {
  const db = loadDB();
  return db.sharedCredentials.filter(
    (sharedCredential) => sharedCredential.holderDID === holderDID
  );
}

function addRevocation(credentialId, issuerAddress) {
  const db = loadDB();
  const revocation = {
    id: crypto.randomUUID(),
    credentialId,
    issuerAddress,
    revokedAt: new Date().toISOString(),
  };

  db.revocations.push(revocation);
  saveDB(db);

  console.log("Revocation recorded:", credentialId);

  return revocation;
}

function isCredentialRevoked(credentialId) {
  const db = loadDB();
  return db.revocations.some((revocation) => revocation.credentialId === credentialId);
}

module.exports = {
  createDID,
  getAllDIDs,
  saveCredentialMetadata,
  getCredentialMetadata,
  getCredentialData,
  getIssuerCredentials,
  getHolderCredentials,
  saveSharedCredential,
  getSharedCredential,
  getHolderSharedCredentials,
  addRevocation,
  isCredentialRevoked,
};
