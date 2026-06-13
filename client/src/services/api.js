import axios from "axios";

const API_URL = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const issuerAPI = {
  createCredential: (data) => api.post("/api/issuer/create-credential", data),
  getCredentials: () => api.get("/api/issuer/credentials"),
  getCredential: (id) => api.get(`/api/issuer/credential/${id}`),
  revokeCredential: (id) => api.post(`/api/issuer/revoke-credential/${id}`),
  getStats: () => api.get("/api/issuer/stats"),
};

export const holderAPI = {
  createWallet: () => api.post("/api/holder/create-wallet"),
  getWallets: () => api.get("/api/holder/wallets"),
  getCredentials: (did) => api.get(`/api/holder/credentials/${did}`),
  getCredential: (id) => api.get(`/api/holder/credential/${id}`),
  shareCredential: (data) =>
    api.post("/api/holder/share-credential", data),
  getSharedCredentials: (did) =>
    api.get(`/api/holder/shared-credentials/${did}`),
};

export const verifierAPI = {
  verifyCredential: (data) =>
    api.post("/api/verifier/verify-credential", data),
  viewSharedCredential: (data) =>
    api.post("/api/verifier/view-shared-credential", data),
};

export default api;
