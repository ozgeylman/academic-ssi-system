# Academic SSI System

Bu proje, akademik belgelerin dijital olarak oluşturulması ve doğrulanması için hazırlanmış bir bitirme projesi prototipidir.

Sistemde üç temel rol vardır:

- Öğrenci: DID oluşturur, kendisine ait credential'ları görür ve seçtiği alanları paylaşabilir.
- Üniversite: Öğrenci adına akademik credential oluşturur ve gerekirse kendi oluşturduğu credential'ı iptal eder.
- İşveren: Credential ID veya paylaşılan credential ID ile doğrulama yapar.

Credential'ın detaylı verisi IPFS'te tutulur. Blockchain tarafında ise credential ID, IPFS CID, hash, issuer, holder DID, durum ve geçerlilik tarihi gibi doğrulama bilgileri saklanır.

## Gereksinimler

Projeyi çalıştıracak bilgisayarda şunlar olmalıdır:

- Node.js
- npm

IPFS için ayrıca sistem geneline kurulum yapmak zorunlu değildir. Windows'ta proje içindeki Kubo dosyası ve `tools/start-ipfs-daemon.ps1` scripti kullanılabilir.

## Klasör Yapısı

```text
academic-ssi-system/
  blockchain/   Solidity smart contract ve Hardhat ayarları
  client/       React arayüzü
  server/       Express API, IPFS ve blockchain servisleri
  docs/         Mimari ve akış notları
  tools/        IPFS ve yardımcı scriptler
```

## İlk Kurulum

Projeyi ilk kez çalıştırmadan önce bağımlılıklar kurulmalıdır. Kök dizinden başlayarak aşağıdaki komutları sırayla çalıştırın.

```powershell
cd blockchain
npm install
```

```powershell
cd ../server
npm install
```

```powershell
cd ../client
npm install
```

Bu işlemlerden sonra şu klasörler oluşur:

```text
blockchain/node_modules
server/node_modules
client/node_modules
```

Bu klasörler projeyle birlikte gönderilmez. Başka bir bilgisayarda `npm install` komutlarıyla yeniden oluşturulur.

Kök dizinde `package.json` yoktur. Bu yüzden kök dizinde `npm install` veya `npm start` çalıştırılmaz.

## Çalıştırma

En kontrollü yöntem servisleri ayrı terminallerde başlatmaktır. Aşağıdaki adımlarda her başlık için yeni bir terminal açın.

### 1. IPFS'i Başlat

Kök dizinde:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\start-ipfs-daemon.ps1
```

Bu terminal açık kalmalıdır.

### 2. Blockchain Ağını Başlat

Yeni terminalde:

```powershell
cd blockchain
npm run node
```

Bu terminal açık kalmalıdır.

### 3. Contract'ı Deploy Et

Yeni terminalde:

```powershell
cd blockchain
npm run deploy
```

Bu komut bittikten sonra terminal kapatılabilir. Deploy işleminden sonra `server/data/deployment.json` dosyası güncellenir.

### 4. Backend'i Başlat

Yeni terminalde:

```powershell
cd server
npm start
```

Backend şu adreste çalışır:

```text
http://localhost:5000
```

Kontrol etmek için tarayıcıdan şu adres açılabilir:

```text
http://localhost:5000/api/health
```

### 5. Frontend'i Başlat

Yeni terminalde:

```powershell
cd client
npm start
```

Uygulama tarayıcıda şu adreste açılır:

```text
http://localhost:3000
```

## Tek Komutla Başlatma

Windows'ta kök dizinde şu script de kullanılabilir:

```powershell
.\start.bat
```

Bu script IPFS, blockchain, backend ve frontend servislerini başlatmaya çalışır. Bir hata olduğunda hangi serviste sorun olduğunu görmek için manuel çalıştırma yöntemi daha anlaşılırdır.

## Demo Kullanım Sırası

Uygulama açıldıktan sonra temel demo akışı şöyledir:

1. `Öğrenci Wallet` ekranına girin.
2. `Yeni DID Oluştur` butonuna basın.
3. Oluşan DID değerini kopyalayın.
4. `Üniversite Paneli` ekranına girin.
5. Yeni credential oluşturun.
6. `Holder DID` alanına öğrenciden kopyalanan DID değerini yazın.
7. Credential oluşturulduktan sonra credential ID değerini alın.
8. `İşveren Doğrulama` ekranına girin.
9. Credential ID ile doğrulama yapın.

Paylaşım akışını denemek için:

1. `Öğrenci Wallet` ekranında bir credential seçin.
2. Paylaşmak istediğiniz alanları işaretleyin.
3. Oluşan shared credential ID değerini kopyalayın.
4. `İşveren Doğrulama` ekranında `Paylaşılan Credential` sekmesini açın.
5. Shared credential ID ile doğrulama yapın.

## Varsayılan Adresler

```text
Frontend:    http://localhost:3000
Backend:     http://localhost:5000
Health:      http://localhost:5000/api/health
Hardhat RPC: http://127.0.0.1:8545
IPFS API:    http://127.0.0.1:5001
```

## Doğrulama Mantığı

Credential doğrulanırken sistem genel olarak şu kontrolleri yapar:

1. Credential blockchain üzerinde kayıtlı mı?
2. Credential iptal edilmiş mi?
3. Credential'ın geçerlilik tarihi dolmuş mu?
4. IPFS'ten gelen veri ile kayıtlı hash uyuşuyor mu?

Bu kontrollerden biri başarısız olursa credential geçerli kabul edilmez.

## Kullanılan Teknolojiler

- React
- Node.js
- Express
- Solidity
- Hardhat
- ethers.js
- IPFS Kubo

Demo verileri `server/data/local_db.json` dosyasında tutulur.

## Bilinmesi Gerekenler

Bu proje üretim sistemi değil, çalışan bir prototiptir.

Projede PostgreSQL kullanılmıyor. MetaMask kullanılmıyor. Credential verileri için ayrı bir şifreli veri kasası yok. Selective disclosure kısmı kriptografik değildir; öğrenci hangi alanları paylaşacağını seçer, backend sadece seçilen alanlardan ayrı bir paylaşım çıktısı oluşturur.

DID ve credential yapısı W3C VC formatına benzetilmiştir, fakat tam W3C Verifiable Credential implementasyonu değildir. JSON-LD context doğrulaması, resmi proof suite ve gerçek VC imza modeli uygulanmamıştır.

Gerçek bir sistemde bu prototipe ek olarak kimlik doğrulama, kalıcı veritabanı, yetki kontrolü, audit kayıtları ve daha güçlü anahtar yönetimi gerekir.
