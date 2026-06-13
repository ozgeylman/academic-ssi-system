import React, { useState, useEffect } from "react";
import Card from "../components/Card.jsx";
import Alert from "../components/Alert.jsx";
import { issuerAPI } from "../services/api";
import { BarChart3, Zap } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await issuerAPI.getStats();
      setStats(response.data.stats);
    } catch (err) {
      setError("İstatistikler yüklenemedi");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && <Alert type="error" message={error} />}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-600 text-sm font-medium">
                Toplam Credential
              </p>
              <p className="text-3xl font-bold text-purple-900">
                {loading ? "..." : stats?.totalCredentials || 0}
              </p>
            </div>
            <BarChart3 size={40} className="text-purple-400" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-600 text-sm font-medium">
                Aktif Credential
              </p>
              <p className="text-3xl font-bold text-blue-900">
                {loading ? "..." : stats?.activeCredentials || 0}
              </p>
            </div>
            <Zap size={40} className="text-blue-400" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-600 text-sm font-medium">
                İptal Edilen Credential
              </p>
              <p className="text-3xl font-bold text-red-900">
                {loading ? "..." : stats?.revokedCredentials || 0}
              </p>
            </div>
            <BarChart3 size={40} className="text-red-400" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-700 text-sm font-medium">
                Suresi Dolan Credential
              </p>
              <p className="text-3xl font-bold text-yellow-900">
                {loading ? "..." : stats?.expiredCredentials || 0}
              </p>
            </div>
            <BarChart3 size={40} className="text-yellow-500" />
          </div>
        </Card>
      </div>

      <Card title="Sistem Hakkında">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">
              Self-Sovereign Identity (SSI) Destekli Blockchain Akademik
              Credential Sistemi
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed">
              Bu sistem merkeziyetsiz kimlik yönetimi, doğrulanabilir akademik
              credential yönetimi ve blockchain tabanlı güven mimarisi
              sağlamaktadır. Öğrenciler kendi kimliklerini yönetebilir,
              credential'larını seçici açıklama (selective disclosure) ile
              paylaşabilir ve işverenler bu credential'ları doğrulayabilir.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div>
              <h5 className="font-semibold text-gray-700 mb-1">Teknoloji</h5>
              <p className="text-sm text-gray-600">
                React, Node.js, Solidity, IPFS, Hardhat
              </p>
            </div>
            <div>
              <h5 className="font-semibold text-gray-700 mb-1">Roller</h5>
              <p className="text-sm text-gray-600">
                Üniversite, Öğrenci, İşveren
              </p>
            </div>
            <div>
              <h5 className="font-semibold text-gray-700 mb-1">Amaç</h5>
              <p className="text-sm text-gray-600">
                Akademik credential'ların merkeziyetsiz yönetimi
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Başlangıç">
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Sistemi kullanmaya başlamak için:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
            <li>
              <strong>Üniversite Paneli</strong>'nde credential oluşturun
            </li>
            <li>
              <strong>Öğrenci Wallet</strong>'te DID oluşturun ve credential'ları
              görüntüleyin
            </li>
            <li>
              Credential'ları <strong>seçici açıklama</strong> ile paylaşın
            </li>
            <li>
              <strong>İşveren Doğrulama</strong>'da credential'ları doğrulayın
            </li>
          </ol>
        </div>
      </Card>
    </div>
  );
}
