# Diyagram Notları

Bu dosya resmi UML çıktısı gibi düşünülmemeli. Projedeki ana rolleri ve akışları kısa şekilde göstermek için tutuldu.

## Roller

```text
Öğrenci
  - DID oluşturur
  - Kendisine ait credential'ları görür
  - Seçili alanları paylaşabilir

Üniversite
  - Öğrenci adına credential oluşturur
  - Kendi verdiği credential'ı iptal edebilir

İşveren
  - Credential doğrular
  - Paylaşılmış credential bilgisini kontrol eder
```

## Bileşenler

```text
React Client
  |
  v
Express API
  |-----------------> IPFS Kubo
  |-----------------> Hardhat / AcademicCredential Contract
  |
  v
local_db.json
```

React sadece API ile konuşur. IPFS ve blockchain işlemleri backend tarafında yapılır.

## Credential Oluşturma

```text
Üniversite -> Frontend: formu doldurur
Frontend -> Backend: credential isteği gönderir
Backend -> IPFS: credential JSON kaydedilir
IPFS -> Backend: CID döner
Backend -> Contract: credential kaydı yazılır
Backend -> local_db.json: demo metadata kaydedilir
Backend -> Frontend: sonuç döner
```

Bu akışta credential'ın detaylı içeriği IPFS'tedir. Blockchain sadece doğrulama için gerekli özeti tutar.

## Credential Doğrulama

```text
İşveren -> Frontend: credential id girer
Frontend -> Backend: doğrulama isteği gönderir
Backend -> Contract: credential kaydı okunur
Backend -> IPFS: CID ile veri çekilir
Backend -> Backend: hash, iptal ve süre kontrolleri yapılır
Backend -> Frontend: geçerli/geçersiz sonucu döner
```

Credential iptal edilmişse, hash tutmuyorsa veya geçerlilik tarihi geçmişse doğrulama başarısız olur.

## İptal Akışı

```text
Üniversite -> Frontend: credential iptal eder
Frontend -> Backend: iptal isteği gönderir
Backend -> Contract: revokeCredential çağrılır
Contract -> Backend: sadece issuer yetkiliyse işlem başarılı olur
Backend -> local_db.json: lokal durum güncellenir
```

Buradaki önemli nokta şudur: Bir credential'ı sadece onu oluşturan issuer iptal edebilir. Farklı bir hesapla iptal denenirse contract işlemi reddeder.

## Paylaşım Akışı

```text
Öğrenci -> Frontend: paylaşılacak alanları seçer
Frontend -> Backend: seçili alanlar gönderilir
Backend -> IPFS/local data: credential verisi okunur
Backend -> local_db.json: paylaşım kaydı oluşturulur
Backend -> Frontend: paylaşım id döner
```

Bu kısım kriptografik selective disclosure değildir. Sistem seçilen alanları ayrı bir paylaşım nesnesi olarak hazırlar.

## Kısa Durum Özeti

```text
Aktif
  -> Credential doğrulanabilir

İptal edilmiş
  -> Issuer credential'ı iptal etmiştir

Süresi dolmuş
  -> Geçerlilik tarihi geçmiştir
```

Doğru sonuç için bu durumlar hem blockchain kaydı hem de backend doğrulama mantığı ile birlikte kontrol edilir.
