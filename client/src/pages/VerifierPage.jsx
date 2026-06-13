import React, { useState } from "react";
import Card from "../components/Card.jsx";
import Alert from "../components/Alert.jsx";
import { verifierAPI } from "../services/api";
import { CheckCircle, AlertCircle } from "lucide-react";

export default function VerifierPage() {
  const [verificationResult, setVerificationResult] = useState(null);
  const [selectedSharedData, setSelectedSharedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [credentialInput, setCredentialInput] = useState("");
  const [sharedCredentialInput, setSharedCredentialInput] = useState("");
  const [activeTab, setActiveTab] = useState("direct");

  const handleVerifyCredential = async (e) => {
    e.preventDefault();
    if (!credentialInput.trim()) {
      setError("Lütfen credential ID giriniz");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await verifierAPI.verifyCredential({
        credentialId: credentialInput,
      });
      setVerificationResult(response.data.verification);
      setSelectedSharedData(null);
    } catch (err) {
      setError("Doğrulama başarısız: " + err.response?.data?.details);
      setVerificationResult(null);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewSharedCredential = async (e) => {
    e.preventDefault();
    if (!sharedCredentialInput.trim()) {
      setError("Lütfen shared credential ID giriniz");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await verifierAPI.viewSharedCredential({
        sharedCredentialId: sharedCredentialInput,
      });
      setSelectedSharedData(response.data);
      setVerificationResult(null);
    } catch (err) {
      setError(
        "Shared credential görüntülenemedi: " + err.response?.data?.details
      );
      setSelectedSharedData(null);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">İşveren Doğrulama</h1>

      {error && <Alert type="error" message={error} />}

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab("direct")}
          className={`px-4 py-2 rounded-lg transition ${
            activeTab === "direct"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          Doğrudan Doğrula
        </button>
        <button
          onClick={() => setActiveTab("shared")}
          className={`px-4 py-2 rounded-lg transition ${
            activeTab === "shared"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          Paylaşılan Credential
        </button>
      </div>

      {activeTab === "direct" ? (
        <Card title="Credential Doğrulaması">
          <form onSubmit={handleVerifyCredential} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credential ID
              </label>
              <input
                type="text"
                value={credentialInput}
                onChange={(e) => setCredentialInput(e.target.value)}
                placeholder="Örn: cred_1234567890"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition"
            >
              {loading ? "Doğrulanıyor..." : "Doğrula"}
            </button>
          </form>

          {verificationResult && (
            <div className="mt-6 p-4 rounded-lg bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-2 mb-4">
                {verificationResult.valid ? (
                  <CheckCircle className="text-green-600" size={24} />
                ) : (
                  <AlertCircle className="text-red-600" size={24} />
                )}
                <span
                  className={`font-bold text-lg ${
                    verificationResult.valid
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {verificationResult.valid ? "Geçerli" : "Geçersiz"}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div>
                  <strong className="text-gray-700">Credential ID:</strong>
                  <p className="text-gray-600">{verificationResult.credentialId}</p>
                </div>
                <div>
                  <strong className="text-gray-700">İssuer:</strong>
                  <p className="text-gray-600">{verificationResult.details.issuer}</p>
                </div>
                <div>
                  <strong className="text-gray-700">Blockchain Durumu:</strong>
                  <p
                    className={
                      verificationResult.details.blockchainValid
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {verificationResult.details.blockchainValid
                      ? "Geçerli ✓"
                      : "Geçersiz ✗"}
                  </p>
                </div>
                <div>
                  <strong className="text-gray-700">Hash Doğrulaması:</strong>
                  <p
                    className={
                      verificationResult.details.hashValid
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {verificationResult.details.hashValid
                      ? "Doğru ✓"
                      : "Yanlış ✗"}
                  </p>
                </div>
                <div>
                  <strong className="text-gray-700">İptal Durumu:</strong>
                  <p
                    className={
                      verificationResult.details.revoked
                        ? "text-red-600"
                        : "text-green-600"
                    }
                  >
                    {verificationResult.details.revoked
                      ? "İptal edilmiş ✗"
                      : "Aktif ✓"}
                  </p>
                </div>
                <div>
                  <strong className="text-gray-700">Süre Durumu:</strong>
                  <p
                    className={
                      verificationResult.details.expired
                        ? "text-red-600"
                        : "text-green-600"
                    }
                  >
                    {verificationResult.details.expired
                      ? "Süresi dolmuş ✗"
                      : "Süresi geçerli ✓"}
                  </p>
                </div>
                <div>
                  <strong className="text-gray-700">İşlenme Tarihi:</strong>
                  <p className="text-gray-600">
                    {new Date(verificationResult.details.issuedAt).toLocaleDateString(
                      "tr-TR"
                    )}
                  </p>
                </div>
                {verificationResult.details.expiresAt && (
                  <div>
                    <strong className="text-gray-700">Geçerlilik Tarihi:</strong>
                    <p className="text-gray-600">
                      {new Date(
                        verificationResult.details.expiresAt
                      ).toLocaleDateString("tr-TR")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      ) : (
        <Card title="Paylaşılan Credential Görüntüle">
          <form onSubmit={handleViewSharedCredential} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shared Credential ID
              </label>
              <input
                type="text"
                value={sharedCredentialInput}
                onChange={(e) => setSharedCredentialInput(e.target.value)}
                placeholder="Örn: shared_cred_1234567890_..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition"
            >
              {loading ? "Alınıyor..." : "Görüntüle"}
            </button>
          </form>

          {selectedSharedData && (
            <div className="mt-6 p-4 rounded-lg bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-2 mb-4">
                {selectedSharedData.verification.valid ? (
                  <CheckCircle className="text-green-600" size={24} />
                ) : (
                  <AlertCircle className="text-red-600" size={24} />
                )}
                <span
                  className={`font-bold text-lg ${
                    selectedSharedData.verification.valid
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {selectedSharedData.verification.valid ? "Geçerli" : "Geçersiz"}
                </span>
              </div>

              {selectedSharedData.verification.expired && (
                <Alert
                  type="error"
                  message="Bu credential'in gecerlilik suresi dolmus."
                />
              )}

              <div className="mb-4">
                <strong className="text-gray-700 text-sm">
                  Seçici Açıklama (Selective Disclosure)
                </strong>
                <p className="text-gray-600 text-sm mt-1">
                  Aşağıda sadece öğrencinin paylaşmayı onayladığı alanlar
                  görüntülenmektedir:
                </p>
              </div>

              <div className="space-y-2 text-sm">
                {Object.entries(selectedSharedData.selectively_disclosed_data).map(
                  ([key, value]) => (
                    <div key={key}>
                      <strong className="text-gray-700">{key}:</strong>
                      <p className="text-gray-600">{value}</p>
                    </div>
                  )
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-300">
                <p className="text-xs text-gray-500">
                  Diğer alanlar gizli tutulmuştur.
                </p>
              </div>
            </div>
          )}
        </Card>
      )}

      <Card title="Doğrulama Süreci">
        <div className="space-y-3 text-sm text-gray-600">
          <p>
            <strong className="text-gray-700">1. Doğrudan Doğrulama:</strong>
          </p>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li>Credential ID'ni giriniz</li>
            <li>Sistem blockchain'de kayıtlı mı kontrol eder</li>
            <li>Hash doğrulaması yapılır</li>
            <li>İptal durumu kontrol edilir</li>
          </ul>

          <p className="mt-4">
            <strong className="text-gray-700">2. Paylaşılan Credential:</strong>
          </p>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li>Shared Credential ID'ni giriniz</li>
            <li>Öğrencinin seçtiği alanlar görüntülenir</li>
            <li>Diğer alanlar gizli tutulur (privacy)</li>
            <li>Doğrulama yapılır</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
