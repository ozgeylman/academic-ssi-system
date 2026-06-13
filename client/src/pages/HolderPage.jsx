import React, { useEffect, useState } from "react";
import { Check, Copy, Eye, Plus, Share2 } from "lucide-react";
import Alert from "../components/Alert.jsx";
import Card from "../components/Card.jsx";
import Toast from "../components/Toast.jsx";
import { holderAPI } from "../services/api";

const availableFields = [
  { key: "studentName", label: "Adi Soyadi" },
  { key: "department", label: "Bolum" },
  { key: "degree", label: "Derece" },
  { key: "graduationYear", label: "Mezuniyet Yili" },
  { key: "gpa", label: "GPA" },
];

function fieldLabel(field) {
  return availableFields.find((item) => item.key === field)?.label || field;
}

export default function HolderPage() {
  const [wallets, setWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [credentials, setCredentials] = useState([]);
  const [sharedCredentials, setSharedCredentials] = useState([]);
  const [credentialCounts, setCredentialCounts] = useState({});
  const [selectedCredential, setSelectedCredential] = useState(null);
  const [lastSharedCredential, setLastSharedCredential] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [toast, setToast] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedDID, setCopiedDID] = useState(null);
  const [copiedSharedId, setCopiedSharedId] = useState(null);
  const [shareData, setShareData] = useState({
    credentialId: "",
    selectedFields: [],
  });
  const selectedCid =
    selectedCredential?.metadata?.cid ||
    selectedCredential?.cid ||
    selectedCredential?.blockchain?.cid;
  const selectedHash =
    selectedCredential?.metadata?.hash ||
    selectedCredential?.hash ||
    selectedCredential?.blockchain?.hash;

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    try {
      setLoading(true);
      const response = await holderAPI.getWallets();
      setWallets(response.data.wallets);
      setError(null);
    } catch (err) {
      setError("Wallet'lar yuklenemedi");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWallet = async () => {
    try {
      setError(null);
      await holderAPI.createWallet();
      setSuccess("DID Wallet basariyla olusturuldu.");
      setToast({ message: "Yeni DID olusturuldu", type: "success" });
      fetchWallets();
    } catch (err) {
      setError("Wallet olusturulamadi: " + (err.response?.data?.details || err.message));
      console.error(err);
    }
  };

  const handleCopyDID = async (did) => {
    try {
      await navigator.clipboard.writeText(did);
      setCopiedDID(did);
      setToast({ message: "DID panoya kopyalandi", type: "success" });
      setTimeout(() => setCopiedDID(null), 2000);
    } catch (err) {
      setToast({ message: "Kopyalama basarisiz oldu", type: "error" });
      console.error(err);
    }
  };

  const handleCopySharedId = async (sharedCredentialId) => {
    try {
      await navigator.clipboard.writeText(sharedCredentialId);
      setCopiedSharedId(sharedCredentialId);
      setToast({
        message: "Shared Credential ID kopyalandi",
        type: "success",
      });
      setTimeout(() => setCopiedSharedId(null), 2000);
    } catch (err) {
      setToast({ message: "Kopyalama basarisiz oldu", type: "error" });
      console.error(err);
    }
  };

  const handleSelectWallet = async (wallet) => {
    try {
      setSelectedWallet(wallet);
      setSelectedCredential(null);
      setLoading(true);

      const [credentialsResponse, sharedResponse] = await Promise.all([
        holderAPI.getCredentials(wallet.did),
        holderAPI.getSharedCredentials(wallet.did),
      ]);

      const walletCredentials = credentialsResponse.data.credentials || [];
      setCredentials(walletCredentials);
      setSharedCredentials(sharedResponse.data.sharedCredentials || []);
      setCredentialCounts((prev) => ({
        ...prev,
        [wallet.did]: walletCredentials.length,
      }));
      setError(null);
    } catch (err) {
      setError("Credential'lar yuklenemedi");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldToggle = (field) => {
    setShareData((prev) => ({
      ...prev,
      selectedFields: prev.selectedFields.includes(field)
        ? prev.selectedFields.filter((item) => item !== field)
        : [...prev.selectedFields, field],
    }));
  };

  const openShareModal = (credential) => {
    setShareData({
      credentialId: credential.credentialId,
      selectedFields: [],
    });
    setShowShareModal(true);
  };

  const handleViewDetails = async (credentialId) => {
    try {
      setError(null);
      const response = await holderAPI.getCredential(credentialId);
      setSelectedCredential(response.data);
    } catch (err) {
      setError(
        "Credential detaylari alinamadi: " +
          (err.response?.data?.details || err.message)
      );
      console.error(err);
    }
  };

  const handleShareCredential = async (event) => {
    event.preventDefault();

    if (!selectedWallet) {
      setError("Once bir DID wallet seciniz");
      return;
    }

    if (shareData.selectedFields.length === 0) {
      setError("Lutfen en az bir alan seciniz");
      return;
    }

    try {
      const response = await holderAPI.shareCredential({
        credentialId: shareData.credentialId,
        holderDID: selectedWallet.did,
        selectedFields: shareData.selectedFields,
      });

      const sharedCredential = {
        sharedCredentialId: response.data.sharedCredentialId,
        originalCredentialId: shareData.credentialId,
        holderDID: selectedWallet.did,
        selectedFields: shareData.selectedFields,
        sharedAt: new Date().toISOString(),
      };

      setLastSharedCredential(sharedCredential);
      setSharedCredentials((prev) => [sharedCredential, ...prev]);
      setSuccess(
        `Credential paylasildi. Shared Credential ID: ${sharedCredential.sharedCredentialId}`
      );
      setToast({ message: "Credential paylasildi", type: "success" });
      setShowShareModal(false);
      setShareData({ credentialId: "", selectedFields: [] });
      setError(null);
    } catch (err) {
      setError(
        "Credential paylasilamadi: " + (err.response?.data?.details || err.message)
      );
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} duration={3000} />}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Ogrenci Wallet</h1>
          <p className="text-gray-600 text-sm mt-1">
            DID'lerinizi yonetin ve credential'lari paylasin
          </p>
        </div>
        <button
          onClick={handleCreateWallet}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition shadow-md"
        >
          <Plus size={20} />
          <span>Yeni DID Olustur</span>
        </button>
      </div>

      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      <Card title="DID Wallet'lar">
        {loading && !selectedWallet ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-500 mt-3">Wallet'lar yukleniyor...</p>
          </div>
        ) : wallets.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Henuz DID olusturulmamis</p>
            <p className="text-gray-500 text-sm mt-2">
              Yeni DID Olustur butonunu kullanarak baslayin
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wallets.map((wallet) => (
              <div
                key={wallet.did}
                className={`p-5 rounded-xl border-2 transition cursor-pointer hover:shadow-md ${
                  selectedWallet?.did === wallet.did
                    ? "border-blue-600 bg-blue-50 shadow-lg"
                    : "border-gray-200 bg-white hover:border-blue-400"
                }`}
              >
                <div onClick={() => handleSelectWallet(wallet)} className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-blue-700">ID</span>
                    <p className="font-mono text-xs font-bold text-blue-600 break-all">
                      {wallet.did}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 font-mono">
                    {wallet.address.slice(0, 14)}...
                  </p>
                  <p className="text-xs text-gray-400 mt-3">
                    {new Date(wallet.createdAt).toLocaleDateString("tr-TR")}
                  </p>

                  {credentialCounts[wallet.did] !== undefined && (
                    <div className="mt-3 inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
                      {credentialCounts[wallet.did]} Credential
                    </div>
                  )}
                </div>

                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    handleCopyDID(wallet.did);
                  }}
                  className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium transition ${
                    copiedDID === wallet.did
                      ? "bg-green-100 text-green-700 border border-green-300"
                      : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300"
                  }`}
                >
                  {copiedDID === wallet.did ? (
                    <>
                      <Check size={16} />
                      <span>Kopyalandi</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      <span>DID'yi Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {selectedWallet && (
        <>
          <Card title={`Credential'lar (${credentials.length})`}>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="text-gray-500 mt-3">Credential'lar yukleniyor...</p>
              </div>
            ) : credentials.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">
                  Bu wallet'in credential'i yok
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {credentials.map((credential) => (
                  <div
                    key={credential.credentialId}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-mono text-sm font-semibold text-gray-800">
                          {credential.credentialId}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {credential.issuer || "ABC University"}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDetails(credential.credentialId)}
                          className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded-lg transition"
                          title="Detaylari Gor"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => openShareModal(credential)}
                          className="text-green-600 hover:text-green-800 hover:bg-green-50 p-2 rounded-lg transition"
                          title="Paylas"
                        >
                          <Share2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {lastSharedCredential && (
            <Card title="Son Paylasilan Credential">
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Bu ID'yi Isveren Dogrulama ekraninda Paylasilan Credential
                  sekmesine girin.
                </p>
                <div className="flex flex-col md:flex-row gap-3 md:items-center">
                  <code className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm break-all">
                    {lastSharedCredential.sharedCredentialId}
                  </code>
                  <button
                    onClick={() =>
                      handleCopySharedId(lastSharedCredential.sharedCredentialId)
                    }
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition"
                  >
                    {copiedSharedId === lastSharedCredential.sharedCredentialId ? (
                      <>
                        <Check size={16} />
                        <span>Kopyalandi</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        <span>ID'yi Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </Card>
          )}

          {sharedCredentials.length > 0 && (
            <Card title={`Paylasilan Credential'lar (${sharedCredentials.length})`}>
              <div className="space-y-3">
                {sharedCredentials.map((shared) => (
                  <div
                    key={shared.sharedCredentialId}
                    className="p-4 border border-gray-200 rounded-lg bg-white"
                  >
                    <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">
                          Credential: {shared.originalCredentialId}
                        </p>
                        <p className="font-mono text-sm text-gray-800 break-all">
                          {shared.sharedCredentialId}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          Alanlar: {shared.selectedFields.map(fieldLabel).join(", ")}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopySharedId(shared.sharedCredentialId)}
                        className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 px-4 py-2 rounded-lg font-medium transition"
                      >
                        {copiedSharedId === shared.sharedCredentialId ? (
                          <>
                            <Check size={16} />
                            <span>Kopyalandi</span>
                          </>
                        ) : (
                          <>
                            <Copy size={16} />
                            <span>Kopyala</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {selectedCredential && (
            <Card title="Credential Detaylari">
              <button
                onClick={() => setSelectedCredential(null)}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 mb-4 px-3 py-1 rounded text-sm transition"
              >
                Kapat
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-bold text-gray-800 text-lg border-b-2 border-blue-600 pb-2">
                    Credential Verisi
                  </h4>
                  {selectedCredential.data && (
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 font-medium">Adi Soyadi</p>
                        <p className="text-gray-800 font-semibold mt-1">
                          {selectedCredential.data.studentName}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 font-medium">Bolum</p>
                        <p className="text-gray-800 font-semibold mt-1">
                          {selectedCredential.data.department}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 font-medium">Derece</p>
                        <p className="text-gray-800 font-semibold mt-1">
                          {selectedCredential.data.degree}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-gray-600 font-medium text-xs">
                            Mezuniyet Yili
                          </p>
                          <p className="text-gray-800 font-semibold mt-1">
                            {selectedCredential.data.graduationYear}
                          </p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-gray-600 font-medium text-xs">GPA</p>
                          <p className="text-gray-800 font-semibold mt-1">
                            {selectedCredential.data.gpa}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-gray-800 text-lg border-b-2 border-green-600 pb-2">
                    Blockchain Verisi
                  </h4>
                  {selectedCredential.blockchain && (
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-gray-600 font-medium">Status</p>
                        <p
                          className={`font-bold mt-1 text-lg ${
                            selectedCredential.blockchain.status === "Active"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {selectedCredential.blockchain.status}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 font-medium">CID</p>
                        <p className="text-gray-800 font-mono text-xs break-all mt-1 bg-white p-2 rounded border border-gray-200">
                          {selectedCid || "CID bulunamadi"}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 font-medium text-xs">Hash</p>
                        <p className="text-gray-700 font-mono text-xs break-all mt-1 bg-white p-2 rounded border border-gray-200">
                          {selectedHash
                            ? `${selectedHash.substring(0, 32)}...`
                            : "Hash bulunamadi"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}
        </>
      )}

      {showShareModal && (
        <Card title="Credential Paylas (Secici Aciklama)">
          <div className="space-y-5">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Ipucu:</strong> Paylasmak istediginiz alanlari secerek
                credential'in sadece secilen bilgilerini gosterin.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3">
                Paylasilacak alanlari seciniz:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {availableFields.map((field) => (
                  <label
                    key={field.key}
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={shareData.selectedFields.includes(field.key)}
                      onChange={() => handleFieldToggle(field.key)}
                      className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-blue-600"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600 mb-2">
                <strong>Secilen Alanlar:</strong>
              </p>
              {shareData.selectedFields.length === 0 ? (
                <p className="text-xs text-gray-500 italic">
                  Henuz alan secilmedi
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {shareData.selectedFields.map((field) => (
                    <span
                      key={field}
                      className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-medium"
                    >
                      {fieldLabel(field)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleShareCredential}
                disabled={shareData.selectedFields.length === 0}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-5 py-3 rounded-lg font-medium transition shadow-md"
              >
                Paylas
              </button>
              <button
                onClick={() => setShowShareModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-3 rounded-lg font-medium transition"
              >
                Iptal
              </button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
