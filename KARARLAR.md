# Kararlar

## Temel kararlar

### 1. Expo ile iki sekmeli, sade bir yapı kurdum

**Karar:** Uygulamada İlanlar ve Favoriler olmak üzere iki sekme var; ilan detayı ikisinin de üstüne açılan ayrı bir ekran (`src/app`). Projeyi Expo ile kurdum ve Expo Go üzerinden kendi iPhone'umda deniyorum.

**Neden:** Kullanıcının iki işi var: ilan aramak ve kaydettiklerine dönmek. Detay ayrı bir ekran olduğu için geri dönünce liste kaldığı yerde duruyor. Özel native kod gerekmediği için Expo yeterli. Bilgisayarımdaki emülatör sorunlu olduğundan Expo Go bana hem disk alanı hem zaman kazandırdı.

**Alternatif:** React Native CLI ve emülatör; favoriler için sekme yerine ilan listesinde bir filtre.

**Bedeli:** Yalnızca Expo Go'nun içindeki native modülleri kullanabiliyorum. Uygulamayı Android'de denemedim.

### 2. Her hatayı yeniden denemiyorum

**Karar:** Yalnızca 5xx hatalarını, en fazla iki kez yeniden deniyorum. 4xx cevaplarında ve bağlantı yokken denemiyorum (`src/api/queryClient.ts`).

**Neden:** Örnek API yaklaşık her 10 istekten birinde rastgele 500 dönüyor ve ikinci deneme çoğu zaman düzeliyor. 410 ise kesin bir cevap: ilan kaldırılmış, tekrar sormak bunu değiştirmez. Bağlantı yoksa kullanıcı bunu beklemeden öğrenmeli.

**Alternatif:** Hiç yeniden denemeyip her hatada "Tekrar dene" göstermek.

**Bedeli:** Sunucu gerçekten bozuksa hata mesajı üç istek bittikten sonra çıkıyor.

### 3. Yeni arama yazılınca eski sonuçları gizliyorum

**Karar:** Kullanıcı yazdığı anda eski liste kalkıyor, sonuç gelene kadar yükleniyor görünümü çıkıyor (`src/app/(tabs)/index.tsx`). Arama ve şehir sorgu anahtarının parçası, eski istek de iptal ediliyor (`src/hooks/useJobs.ts`).

**Neden:** API 1-2 harfli aramalara 2,5 saniyede, uzunlara bir saniyeden kısa sürede cevap veriyor. "a" yazıp hemen "yazılım" yazınca "a"nın cevabı sonradan geliyor. Anahtarlar ayrı olduğu için bu cevap yeni sonucun yerine geçemiyor.

**Alternatif:** Yeni sonuç gelene kadar eski listeyi soluk göstermek.

**Bedeli:** Her aramada liste kısa süre kayboluyor. İstek son harften 400 ms sonra gidiyor.

### 4. API verisini, favorileri ve ekran durumunu ayrı yerlerde tutuyorum

**Karar:** API verisi TanStack Query'de (`src/hooks`), favoriler Zustand'da (`src/store/favorites.ts`), arama metni ve seçili şehir ilan ekranının kendi durumunda.

**Neden:** API verisi sayfalanıyor, eskiyor ve hata verebiliyor; TanStack Query bunları hazır çözüyor. Favorileri ise üç ekran birden kullanıyor ve telefonda kalmaları gerekiyor. Zustand'da her kalp yalnızca kendi ilanını dinlediği için birine basınca ekrandaki diğer kartlar yeniden çizilmiyor.

**Alternatif:** Hepsini Redux'ta tutmak veya favoriler için React Context kullanmak.

**Bedeli:** İki kütüphane var ve hangi verinin nerede durduğunu bilmek gerekiyor.

### 5. Telefonda yalnızca favorileri, ilan özetiyle birlikte saklıyorum

**Karar:** Her favorinin özetini (başlık, şirket, şehir, çalışma şekli, yayın tarihi, maaş), eklenme zamanını ve kaldırılıp kaldırılmadığını AsyncStorage'da saklıyorum. İlan listesini, açıklamaları ve aramaları saklamıyorum.

**Neden:** Yalnızca `id` saklasaydım bağlantı yokken favorilerde gösterecek bir şey olmazdı. İlan listesi ise hızla eskiyor; dünkü listeyi göstermek kapanmış ilanları açık gibi göstermek olurdu.

**Alternatif:** Yalnızca `id` saklamak veya SQLite ile bütün ilanları saklamak.

**Bedeli:** Bağlantı yokken özet eski kalabiliyor; bağlantı gelip Favoriler açılınca güncelleniyor. İlan detayı da bağlantı yokken açılmıyor.

## Düşünme sorusu: Zeynep'in favorisi

**1. Zeynep her iki durumda ekranda ne görmeli? Neden?**

- **İnternet yokken:** İlanı, kaydettiği hâliyle ve "Bağlantı yok, kayıtlı bilgiler gösteriliyor" notuyla görmeli. Telefon ilanın kaldırıldığını o anda bilemez, çünkü soracağı sunucuya ulaşamıyor. Bilgiyi güncelmiş gibi de göstermemeli.
- **İnternet varken:** İlan listede kalmalı ama üzerinde "Yayından kaldırıldı" yazmalı. Sessizce silinirse Zeynep favorisinin neden kaybolduğunu anlayamaz ve bunu uygulamanın hatası sanabilir. Listeden çıkarmaya kendisi karar vermeli.

**2. Bunun için telefonda hangi bilgileri saklardım?**

- **İlanın özeti:** Bağlantı yokken kartı gösterebilmek için. Yalnızca `id` saklasaydım ekran boş kalırdı.
- **Eklenme zamanı:** Son eklenen favori üstte dursun diye.
- **Kaldırıldı bilgisi:** Zeynep bunu bir kez öğrendikten sonra yeniden internetsiz kalsa da etiket görünsün diye.

Bu davranışı kodladım; ayrıntısı "Ek özellikler" bölümünde.

## Belgede belirtilmeyen durumlar

### Liste yenilenince yalnızca ilk sayfa isteniyor

**Karar:** Kullanıcı listeyi aşağı çekince yüklenmiş sayfaları bırakıp yalnızca ilk sayfayı yeniden istiyorum (`src/hooks/useJobs.ts`).

**Neden:** TanStack Query normalde yüklenmiş bütün sayfaları sırayla yeniler. 10 sayfa inmiş bir kullanıcı için bu 10 istek demek. Her istek yaklaşık %10 ihtimalle hata verdiği için yenileme hem uzun sürer hem de yarıda kalabilir.

**Alternatif:** Bütün sayfaları yenilemek.

**Bedeli:** Aşağıdaki ilanlar, kullanıcı kaydırdıkça yeniden yükleniyor.

### Aynı ilan iki sayfada gelirse bir kez gösteriliyor

**Karar:** Sayfaları birleştirirken aynı `id`'ye sahip ilanları teke indiriyorum (`src/hooks/useJobs.ts`).

**Neden:** API sayfa numarasıyla çalışıyor. Kullanıcı kaydırırken ilan listesi değişirse sayfaların sınırı kayıyor ve aynı ilan iki sayfada birden gelebiliyor. Bu, listede hem tekrar hem de anahtar çakışması demek.

**Alternatif:** Son görülen ilandan devam eden (cursor) bir sayfalama. Bunun için API'nin değişmesi gerekirdi.

**Bedeli:** Tersi durumu çözmüyor: bir ilan kapanınca sayfa sınırına denk gelen başka bir ilan atlanabiliyor. Liste yenilenince görünüyor.

### Kapanan ilanın eski bilgileri gösterilmiyor

**Karar:** Detay isteği 410 dönerse, ilan daha önce açılmış olsa bile yalnızca "Bu ilan yayından kaldırıldı" mesajını gösteriyorum (`src/app/job/[id].tsx`).

**Neden:** TanStack Query önceki cevabı bellekte tutuyor. Onu göstermeye devam etseydim kullanıcı ilanı hâlâ açık sanabilirdi.

**Alternatif:** Eski bilgileri üstünde bir uyarıyla göstermek.

**Bedeli:** Kullanıcı kapanan ilanın ne olduğuna detay ekranından bakamıyor.

### Maaşlar TL kabul ediliyor

**Karar:** Maaş aralığını "TL" ile yazıyorum. Maaş yoksa kartta o satırı hiç göstermiyorum, detayda "Belirtilmemiş" yazıyorum (`src/utils/format.ts`, `src/components/JobDetail.tsx`).

**Neden:** API yalnızca en düşük ve en yüksek tutarı gönderiyor, para birimini göndermiyor. Bütün ilanlar Türkiye'deki şehirlerde olduğu için TL varsaydım. İlanların 202'sinde maaş yok; her kartta "Belirtilmemiş" yazmak listeyi kalabalıklaştırırdı.

**Alternatif:** Para birimi yazmadan yalnızca sayıları göstermek.

**Bedeli:** Başka para birimiyle bir ilan eklenirse yanlış görünür.

## Ek özellikler

### Kaldırılan favorinin etiketlenmesi

**Karar:** Favoriler ekranı her açıldığında kayıtlı ilanları API'ye soruyorum. 410 gelirse ilanı silmeyip "Yayından kaldırıldı" diye etiketliyorum, bağlantı yoksa bunu üstte yazıyorum (`src/hooks/useFavoritesCheck.ts`, `src/hooks/useJob.ts`).

**Neden ekledim:** Zeynep'in durumu favorilerin asıl sorunu: telefondaki kayıt ile sunucudaki gerçek zamanla ayrışıyor.

**Kazandırdığı:** Kullanıcı kapanmış bir ilanı açık sanmıyor, favorisi de habersiz kaybolmuyor. 500 hatası ilanı kapanmış göstermiyor; bunun testi var.

**Alternatif:** İlanın kapandığını yalnızca detaya girince göstermek.

**Bedeli:** API'de toplu sorgu olmadığı için her favoriye bir istek gidiyor. Çok sayıda favorisi olan bir kullanıcı için API'ye toplu kontrol adresi eklenmesi gerekir.

### Şehir sahnesi

**Karar:** Listenin üstüne, seçilen şehre göre değişen bir gece sahnesi koydum: İstanbul'da Galata Kulesi, Bursa'da Uludağ gibi. Şehir değişince gökyüzünün rengi de değişiyor ve yapı ufuktan yükseliyor. Çizimler `react-native-svg` ile yapılıyor (`src/components/CityScene.tsx`, `src/components/landmarks.ts`).

**Neden ekledim:** Şehir, bu uygulamadaki tek filtre. Hangi şehirde olduğunu ve orada kaç ilan bulunduğunu kullanıcı okumadan fark etsin istedim.

**Kazandırdığı:** Uygulamaya kendine ait bir görünüm veriyor. Resim dosyası olmadığı için her ekran boyutunda net duruyor.

**Alternatif:** Düz bir başlık veya hazır şehir fotoğrafları.

**Bedeli:** Üstte yer kaplıyor; bu yüzden liste kaydırılınca ve arama yapılırken küçülüyor. API'ye yeni bir şehir eklenirse ona özel yapı çıkmıyor, yalnızca genel şehir görünüyor; her yeni şehir için elle çizim gerekiyor. Uygulama tek bir koyu temayla geliyor, açık tema yok.
