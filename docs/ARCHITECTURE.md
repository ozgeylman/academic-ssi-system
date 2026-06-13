# Mimari Notları

Bu dosya projeyi sonradan açarken hızlı hatırlamak için tutuldu. Sistem üç ana parçadan oluşuyor: kullanıcı arayüzü, backend API ve doğrulama/depolama katmanı.

## Genel Yapı

Frontend React ile yazıldı. Kullanıcı rolleri arayüzde ayrılıyor: öğrenci, üniversite ve işveren. Arayüz doğrudan blockchain'e gitmez; bütün işlemler backend API üzerinden yapılır.

Backend Express uygulamasıdır. DID oluşturma, credential üretme, IPFS'e veri yazma, smart contract ile konuşma ve doğrulama akışları burada toplanır.

Blockchain katmanında `AcademicCredential` contract'ı vardır. Contract credential'ın kendisini saklamaz. Onun yerine credential id, IPFS CID, veri hash'i, issuer, holder, durum ve geçerlilik tarihi gibi doğrulama için gereken bilgileri tutar.

IPFS tarafında credential'ın detaylı JSON içeriği saklanır. Doğrulama sırasında backend IPFS'ten veriyi çeker ve hash kontrolü yapar.

## Temel Akış

Credential oluşturma akışı kabaca şöyledir:

```text
Üniversite ekranı
  -> Backend API
  -> Credential JSON hazırlanır
  -> JSON IPFS'e yüklenir
  -> CID ve hash smart contract'a yazılır
  -> Lokal demo verisine metadata kaydedilir
```

Credential doğrulama akışı:

```text
İşveren ekranı
  -> Backend API
  -> Smart contract kaydı okunur
  -> IPFS verisi çekilir
  -> Hash, iptal ve süre kontrolleri yapılır
  -> Sonuç arayüze döner
```

## Backend Servisleri

`server/services/blockchainService.js` contract ile konuşan ana katmandır. Credential kaydetme, iptal etme ve doğrulama için blockchain fonksiyonlarını kullanır.

`server/services/ipfsService.js` IPFS Kubo ile konuşur. Credential verisini IPFS'e ekler ve CID ile tekrar okumayı sağlar.

`server/services/didService.js` demo amaçlı DID üretir. Bu kısım gerçek bir DID registry ya da production seviyesinde anahtar yönetimi yerine geçmez.

`server/data/local_db.json` uygulamanın demo verisini tutar. Burada kullanıcı kayıtları, credential metadata'ları ve paylaşım kayıtları bulunur. Bu dosya gerçek veritabanı gibi düşünülmemeli.

## Smart Contract'ın Rolü

Contract sadece doğrulanması gereken minimum bilgiyi tutar. Credential detayları zincire yazılmaz. Bu tercih hem veri boyutunu düşürür hem de hassas akademik bilgilerin doğrudan blockchain'de durmasını engeller.

Contract tarafında credential için durum bilgisi vardır. Credential aktif, iptal edilmiş veya süresi dolmuş olarak yorumlanabilir. Süre dolumu backend doğrulama akışı içinde de kontrol edilir.

## Sınırlar

Bu proje W3C Verifiable Credential standardını tam uygulamaz. Format olarak benzer alanlar kullanılır, fakat resmi proof suite, JSON-LD context doğrulaması ve tam VC imza modeli yoktur.

Selective disclosure kriptografik değildir. Öğrenci arayüzde hangi alanları paylaşmak istediğini seçer, backend de o alanlardan paylaşım nesnesi oluşturur.

MetaMask kullanımı projeden kaldırıldı. Kullanıcı işlemleri backend'in sahip olduğu geliştirme hesabı ile lokal Hardhat ağında yapılır.

Sistem lokal geliştirme ortamı için tasarlandı. Production'a taşınacaksa kimlik doğrulama, kalıcı veritabanı, loglama, yetki kontrolü, gizli anahtar yönetimi ve hata izleme ayrıca ele alınmalıdır.
