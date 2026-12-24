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
