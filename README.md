# İş İlanları Uygulaması

İş ilanlarını listeleyen, aratan ve favorilere eklemeyi sağlayan bir React Native uygulaması. Mobil geliştirici stajı vaka çalışması olarak hazırladım.

Verdiğim kararların nedenleri [KARARLAR.md](KARARLAR.md) dosyasında.

## Ekran kaydı

https://github.com/user-attachments/assets/df135069-eb7f-4bb1-a76a-5b7a7e8aad4c

Kayıt 1 dk 46 sn. Son bölüm, API kapalıyken uygulamanın nasıl davrandığını gösteriyor. Video açılmazsa [buradan indirilebilir](docs/ekran-kaydi.mp4?raw=true).

## Özellikler

- Aşağı kaydırdıkça yüklenen, çekince yenilenen ilan listesi
- Metinle arama ve şehir filtresi; ikisi birlikte çalışır
- İlan detayı ve yayından kaldırılan ilan için açık bir mesaj
- Uygulama kapanınca da kalan favoriler
- Yükleniyor, hata, boş sonuç ve bağlantı yok ekranları

Ek olarak:

- Çalışma şekline göre filtre
- Kullanıcının seçip sürükleyerek sıraladığı şehir listesi
- Aramaya yazılan şehrin tanınması ("izmir mobil" gibi)
- Yayından kaldırılan favorinin silinmeyip etiketlenmesi
- Favori ilan detayının bağlantı yokken de açılması
- Seçilen şehre göre değişen, yana kaydırılabilen şehir sahnesi

## Kurulum

Gerekenler:

- Node.js 22.13 veya daha yeni bir LTS sürümü
- Telefonda [Expo Go](https://expo.dev/go) ya da bilgisayarda iOS simülatörü veya Android emülatörü

```bash
git clone https://github.com/hasandemirbag23/cvona-mobil-vaka.git
cd cvona-mobil-vaka
npm ci
```

## Çalıştırma

İki ayrı terminal gerekiyor. Birincisinde örnek API'yi aç:

```bash
npm run api
```

İkincisinde uygulamayı başlat:

```bash
npm start
```

- **Gerçek telefon:** Telefon ve bilgisayar aynı Wi-Fi'da olmalı. Terminalde çıkan QR kodu iPhone'da kamerayla, Android'de Expo Go ile okut.
- **iOS simülatörü:** `npm start` çalışırken `i` tuşuna bas.
- **Android emülatörü:** `npm start` çalışırken `a` tuşuna bas. İlanlar yüklenmezse uygulamayı `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000 npm start` ile başlat.

API adresini yazmak gerekmiyor; uygulama, Expo'nun çalıştığı bilgisayarın adresini kendisi buluyor. API başka bir adreste veya portta çalışıyorsa adresi elle verebilirsin:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.20:4000 npm start
```

Telefon API'ye ulaşamıyorsa bilgisayarın güvenlik duvarında Node.js'e yerel ağ izni ver.

### Hata ve kaldırılan ilan durumlarını denemek

```bash
npm run api -- --hata=0      # API hiç hata vermez
npm run api -- --hata=100    # her istek hata verir
```

API açıkken bir ilanı yayından kaldırmak için:

```bash
node -e "fetch('http://localhost:3000/api/jobs/12/close',{method:'POST'})"
```

## Testler

```bash
npm test             # otomatik testler
npm run typecheck    # TypeScript kontrolü
npm run lint         # ESLint
```

Testler ilan listesini, favorileri, aramayı, filtreleri, şehir sıralamasını ve bağlantı yokken ilan detayını kapsıyor. Örneğin geç gelen eski bir aramanın yeni sonucun yerine geçmediği test ediliyor.

## Denediğim ortam

Uygulamayı kendi iPhone'umda, Expo Go ile denedim. Android'de denemedim.

## Klasörler

| Klasör | İçinde ne var? |
| --- | --- |
| `api` | Verilen örnek API, değiştirilmedi |
| `docs` | Ekran kaydı |
| `src/app` | Ekranlar |
| `src/components` | Ekranların parçaları |
| `src/hooks` | API sorguları ve ekran davranışları |
| `src/store` | Telefonda saklanan favoriler ve şehirler |
| `src/api` | API istekleri, hata türleri ve veri tipleri |
| `src/__tests__` | Testler |
