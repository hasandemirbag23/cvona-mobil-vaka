# Kararlar

## Temel kararlar

### 1. Expo kullandım ve uygulamayı kendi telefonumda denedim

**Karar:** Projeyi Expo ile kurdum. Emülatör yerine Expo Go ile kendi iPhone'umda deniyorum.

**Neden:** Bilgisayarımdaki emülatör sorunlu çalışıyor ve internete bağlanamıyor. Expo Go ile hem disk alanından hem de zamandan tasarruf ettim. Bu projede özel native kod gerektiren bir şey de yok. Telefonda her seferinde IP adresi yazmamak için uygulama, API adresini Expo sunucusunun adresinden kendisi buluyor (`src/api/baseUrl.ts`).

**Alternatif:** React Native CLI ile kurup emülatörde veya simülatörde denemek.

**Bedeli:** Yalnızca Expo Go'nun içinde gelen native modülleri kullanabiliyorum. Uygulamayı Android'de denemedim. Telefon ile bilgisayarın aynı Wi-Fi ağında olması gerekiyor; değilse adresi `EXPO_PUBLIC_API_URL` ile elle vermek gerekiyor.

### 2. Her hatayı yeniden denemiyorum

**Karar:** Yalnızca 5xx hatalarını, en fazla iki kez yeniden deniyorum. 4xx cevaplarında ve bağlantı yokken yeniden denemiyorum (`src/api/queryClient.ts`).

**Neden:** Örnek API yaklaşık her 10 istekten birinde rastgele 500 dönüyor. Bunların çoğu ikinci denemede düzeldiği için kullanıcının hata ekranı görmesine gerek yok. 410 ise ilanın kaldırıldığını söyleyen kesin bir cevap, tekrar sormak sonucu değiştirmez. Bağlantı yoksa kullanıcı bunu beklemeden öğrenmeli.

**Alternatif:** Bütün hataları yeniden denemek veya hiç denemeyip her hatada "Tekrar dene" göstermek.

**Bedeli:** Sunucu gerçekten bozuksa kullanıcı hata mesajını üç istek bittikten sonra görüyor. Bağlantı bir anlığına koparsa da "Tekrar dene"ye kendisi basmak zorunda.

### 3. Yeni arama yazılınca eski sonuçları gizliyorum

**Karar:** Kullanıcı yazmaya başladığı anda eski liste kalkıyor, yeni sonuç gelene kadar yükleniyor görünümü çıkıyor (`src/app/index.tsx`). Arama ve şehir, sorgunun anahtarında yer alıyor ve eski istek iptal ediliyor (`src/hooks/useJobs.ts`).

**Neden:** Örnek API 1-2 harfli aramalara 2,5 saniyede, uzun aramalara bir saniyeden kısa sürede cevap veriyor. "a" yazıp hemen "yazılım" yazınca "a"nın cevabı sonradan geliyor. Anahtarlar ayrı olduğu için bu cevap yeni listenin yerine geçemiyor. Eski sonuçları bekletseydim, kutuda "yazılım" yazarken ekranda saniyelerce başka ilanlar duracaktı.

**Alternatif:** Yeni sonuç gelene kadar eski listeyi soluk göstermek.

**Bedeli:** Her aramada liste kısa süre kayboluyor. İstek de son harften 400 ms sonra gidiyor.

## Ek özellikler

### Şehir sahnesi

**Karar:** Listenin üstüne, seçilen şehre göre değişen bir gece sahnesi koydum: İstanbul'da Galata Kulesi, Bursa'da Uludağ gibi. Şehir değişince gökyüzünün rengi de değişiyor ve yapı ufuktan yükseliyor. Çizimler `react-native-svg` ile yapılıyor (`src/components/CityScene.tsx`, `src/components/landmarks.ts`).

**Neden ekledim:** Şehir, bu uygulamadaki tek filtre. Hangi şehirde olduğunu ve orada kaç ilan bulunduğunu kullanıcı okumadan fark etsin istedim.

**Kazandırdığı:** Uygulamaya kendine ait bir görünüm veriyor. Resim dosyası olmadığı için her ekran boyutunda net duruyor.

**Alternatif:** Düz bir başlık veya hazır şehir fotoğrafları.

**Bedeli:** Üstte yer kaplıyor; bu yüzden liste kaydırılınca ve arama yapılırken küçülüyor. API'ye yeni bir şehir eklenirse ona özel yapı çıkmıyor, yalnızca genel şehir görünüyor; her yeni şehir için elle çizim gerekiyor. Uygulama tek bir koyu temayla geliyor, açık tema yok.
