import React, { useState, useEffect } from "react";
import Card from "../components/Card.jsx";
import Alert from "../components/Alert.jsx";
import { issuerAPI } from "../services/api";
import { Plus, Trash2, Eye } from "lucide-react";

function defaultExpirationDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 5);
  return date.toISOString().slice(0, 10);
}

function statusLabel(status) {
  if (status === "expired") return "Suresi Doldu";
  if (status === "revoked") return "Iptal";
  return "Aktif";
}

function statusClass(status) {
  if (status === "expired") return "bg-yellow-100 text-yellow-800";
  if (status === "revoked") return "bg-red-100 text-red-800";
  return "bg-green-100 text-green-800";
}

export default function IssuerPage() {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState(null);
  const [formData, setFormData] = useState({
    studentName: "",
    department: "",
    degree: "Lisans",
    graduationYear: new Date().getFullYear().toString(),
    gpa: "3.5",
    holderDID: "",
    expiresAt: defaultExpirationDate(),
  });

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const response = await issuerAPI.getCredentials();
      setCredentials(response.data.credentials);
      setError(null);
    } catch (err) {
      setError("Credential'lar yüklenemedi");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateCredential = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      setSuccess(null);

      if (!formData.holderDID.startsWith("did:eth:")) {
        setError("Geçerli bir DID giriniz (did:eth:0x...)");
        return;
      }

      await issuerAPI.createCredential(formData);
      setSuccess("Credential başarıyla oluşturuldu!");
      setFormData({
        studentName: "",
        department: "",
        degree: "Lisans",
        graduationYear: new Date().getFullYear().toString(),
        gpa: "3.5",
        holderDID: "",
        expiresAt: defaultExpirationDate(),
      });
      setShowForm(false);
      fetchCredentials();
    } catch (err) {
      setError("Credential oluşturulamadı: " + err.response?.data?.details);
      console.error(err);
    }
  };

  const handleRevokeCredential = async (credentialId) => {
    if (
      window.confirm(
        "Bu credential'ı iptal etmek istediğinize emin misiniz?"
      )
    ) {
      try {
        setError(null);
        await issuerAPI.revokeCredential(credentialId);
        setSuccess("Credential başarıyla iptal edildi!");
        fetchCredentials();
      } catch (err) {
        setError("Credential iptal edilemedi: " + err.response?.data?.details);
        console.error(err);
      }
    }
  };

  const handleViewDetails = async (credentialId) => {
    try {
      const response = await issuerAPI.getCredential(credentialId);
      setSelectedCredential(response.data);
    } catch (err) {
      setError("Credential detayları alınamadı");
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Üniversite Paneli</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus size={20} />
          Yeni Credential
        </button>
      </div>

      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      {showForm && (
        <Card title="Yeni Credential Oluştur">
          <form onSubmit={handleCreateCredential} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Öğrenci Adı *
                </label>
                <input
                  type="text"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Örn: Ahmet Yılmaz"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bölüm *
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Örn: Bilgisayar Mühendisliği"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Derece *
                </label>
                <select
                  name="degree"
                  value={formData.degree}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option>Lisans</option>
                  <option>Yüksek Lisans</option>
                  <option>Doktora</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mezuniyet Yılı *
                </label>
                <input
                  type="number"
                  name="graduationYear"
                  value={formData.graduationYear}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  min={2000}
                  max={2050}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  GPA *
                </label>
                <input
                  type="number"
                  name="gpa"
                  value={formData.gpa}
                  onChange={handleInputChange}
                  required
                  step="0.01"
                  min="0"
                  max="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Holder DID *
                </label>
                <input
                  type="text"
                  name="holderDID"
                  value={formData.holderDID}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="did:eth:0x..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gecerlilik Tarihi *
                </label>
                <input
                  type="date"
                  name="expiresAt"
                  value={formData.expiresAt}
                  onChange={handleInputChange}
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
              >
                Oluştur
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition"
              >
                İptal
              </button>
            </div>
          </form>
        </Card>
      )}

      <Card title={`Oluşturulan Credential'lar (${credentials.length})`}>
        {loading ? (
          <div className="text-center py-8 text-gray-500">
            Credential'lar yükleniyor...
          </div>
        ) : credentials.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Henüz credential oluşturulmamış
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                    Credential ID
                  </th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                    Holder DID
                  </th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                    Statü
                  </th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                    Tarih
                  </th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                    İşlem
                  </th>
                </tr>
              </thead>
              <tbody>
                {credentials.map((cred) => (
                  <tr key={cred.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {cred.credentialId}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                      {cred.holderDID.slice(0, 15)}...
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass(
                          cred.status
                        )}`}
                      >
                        {statusLabel(cred.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(cred.issuedAt).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="px-4 py-3 text-sm space-x-2">
                      <button
                        onClick={() => handleViewDetails(cred.credentialId)}
                        className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                      >
                        <Eye size={16} /> Detay
                      </button>
                      {cred.status === "active" && (
                        <button
                          onClick={() =>
                            handleRevokeCredential(cred.credentialId)
                          }
                          className="text-red-600 hover:text-red-800 inline-flex items-center gap-1"
                        >
                          <Trash2 size={16} /> İptal
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selectedCredential && (
        <Card title="Credential Detayları">
          <button
            onClick={() => setSelectedCredential(null)}
            className="text-gray-500 hover:text-gray-700 mb-4"
          >
            ✕ Kapat
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Metadata</h4>
              <div className="space-y-1 text-sm text-gray-600">
                <p>
                  <strong>CID:</strong>{" "}
                  {selectedCredential.metadata.cid.slice(0, 20)}...
                </p>
                <p>
                  <strong>Hash:</strong>{" "}
                  {selectedCredential.metadata.hash.slice(0, 20)}...
                </p>
                <p>
                  <strong>Issuer:</strong> {selectedCredential.metadata.issuer}
                </p>
                {selectedCredential.metadata.expiresAt && (
                  <p>
                    <strong>Gecerlilik:</strong>{" "}
                    {new Date(
                      selectedCredential.metadata.expiresAt
                    ).toLocaleDateString("tr-TR")}
                  </p>
                )}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">
                Credential Verisi
              </h4>
              <div className="space-y-1 text-sm text-gray-600">
                <p>
                  <strong>Adı:</strong> {selectedCredential.data.studentName}
                </p>
                <p>
                  <strong>Bölüm:</strong> {selectedCredential.data.department}
                </p>
                <p>
                  <strong>Derece:</strong> {selectedCredential.data.degree}
                </p>
                <p>
                  <strong>GPA:</strong> {selectedCredential.data.gpa}
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
