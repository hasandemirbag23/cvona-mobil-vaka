# Kararlar

## Temel kararlar

### 1. Expo ile iki sekmeli, sade bir yapı kurdum

**Karar:** Uygulamada İlanlar ve Favoriler olmak üzere iki sekme var; ilan detayı ikisinin de üstüne açılan ayrı bir ekran (`src/app`). Projeyi Expo ile kurdum ve Expo Go üzerinden kendi iPhone'umda deniyorum.

**Neden:** Kullanıcının iki işi var: ilan aramak ve kaydettiklerine dönmek. Detay ayrı bir ekran olduğu için geri dönünce liste kaldığı yerde duruyor. Özel native kod gerekmediği için Expo yeterli. Bilgisayarımdaki emülatör sorunlu olduğundan Expo Go bana hem disk alanı hem zaman kazandırdı.

**Alternatif:** React Native CLI ve emülatör; favoriler için sekme yerine ilan listesinde bir filtre.

**Bedeli:** Yalnızca Expo Go'nun içindeki native modülleri kullanabiliyorum. Uygulamayı Android'de denemedim.

### 2. Her hatayı yeniden denemiyorum

**Karar:** Yalnızca 5xx hatalarını, en fazla iki kez yeniden deniyorum. 4xx cevaplarında ve bağlantı yokken denemiyorum (`src/api/queryClient.ts`). Tek istisna şehir listesi: yüklenemezse gelene kadar 5 saniyede bir yeniden istiyorum (`src/hooks/useCities.ts`).

**Neden:** Örnek API yaklaşık her 10 istekten birinde rastgele 500 dönüyor ve ikinci deneme çoğu zaman düzeliyor. 410 ise kesin bir cevap: ilan kaldırılmış, tekrar sormak bunu değiştirmez. Bağlantı yoksa kullanıcı bunu beklemeden öğrenmeli. Şehirler ise ana ekranda ayrı bir hata mesajı göstermiyor; yeniden istenmeseydi bağlantı gelip ilanlar yüklense bile şehir filtresi eksik kalırdı.

**Alternatif:** Hiç yeniden denemeyip her hatada "Tekrar dene" göstermek.

**Bedeli:** Sunucu gerçekten bozuksa hata mesajı üç istek bittikten sonra çıkıyor. Bağlantı yokken de şehirler için arka planda istek gitmeye devam ediyor.

### 3. Yeni arama yazılınca eski sonuçları gizliyorum

**Karar:** Kullanıcı yazdığı anda eski liste kalkıyor, sonuç gelene kadar yükleniyor görünümü çıkıyor (`src/app/(tabs)/index.tsx`). Arama ve şehir sorgu anahtarının parçası, eski istek de iptal ediliyor (`src/hooks/useJobs.ts`).

**Neden:** API 1-2 harfli aramalara 2,5 saniyede, uzunlara bir saniyeden kısa sürede cevap veriyor. "a" yazıp hemen "yazılım" yazınca "a"nın cevabı sonradan geliyor. Anahtarlar ayrı olduğu için bu cevap yeni sonucun yerine geçemiyor.

**Alternatif:** Yeni sonuç gelene kadar eski listeyi soluk göstermek.

**Bedeli:** Her aramada liste kısa süre kayboluyor. İstek son harften 400 ms sonra gidiyor.

### 4. API verisini, favorileri ve ekran durumunu ayrı yerlerde tutuyorum

**Karar:** API verisi TanStack Query'de (`src/hooks`), favoriler ve kullanıcının seçtiği şehirler Zustand'da (`src/store`), arama metni ve seçili şehir ilan ekranının kendi durumunda.

**Neden:** API verisi sayfalanıyor, eskiyor ve hata verebiliyor; TanStack Query bunları hazır çözüyor. Favorileri ise üç ekran birden kullanıyor ve telefonda kalmaları gerekiyor. Zustand'da her kalp yalnızca kendi ilanını dinlediği için birine basınca ekrandaki diğer ilanlar yeniden çizilmiyor.

**Alternatif:** Hepsini Redux'ta tutmak veya favoriler için React Context kullanmak.

**Bedeli:** İki kütüphane var ve hangi verinin nerede durduğunu bilmek gerekiyor.

### 5. Telefonda favori ilanları ve seçilen şehirleri saklıyorum

**Karar:** Her favorinin bilgilerini (başlık, şirket, şehir, çalışma şekli, yayın tarihi, maaş, açıklama, aranan nitelikler), eklenme zamanını ve kaldırılıp kaldırılmadığını AsyncStorage'da saklıyorum. Kullanıcının seçtiği şehirlerin adları ve sırası da orada. Favori olmayan ilanları ve aramaları saklamıyorum.

**Neden:** Yalnızca `id` saklasaydım bağlantı yokken favorilerde gösterecek bir şey olmazdı. İlan listesi ise hızla eskiyor; dünkü listeyi göstermek kapanmış ilanları açık gibi göstermek olurdu.

**Alternatif:** Yalnızca `id` saklamak veya SQLite ile bütün ilanları saklamak.

**Bedeli:** Bağlantı yokken kayıt eski kalabiliyor; bağlantı gelip Favoriler açılınca güncelleniyor. Favori olmayan ilanın detayı bağlantı yokken açılmıyor.

## Düşünme sorusu: Zeynep'in favorisi

**1. Zeynep her iki durumda ekranda ne görmeli? Neden?**

- **İnternet yokken:** İlanı, kaydettiği hâliyle ve "Bağlantı yok, kayıtlı bilgiler gösteriliyor" notuyla görmeli. Telefon ilanın kaldırıldığını o anda bilemez, çünkü soracağı sunucuya ulaşamıyor. Bilgiyi güncelmiş gibi de göstermemeli.
- **İnternet varken:** İlan listede kalmalı ama üzerinde "Yayından kaldırıldı" yazmalı. Sessizce silinirse Zeynep favorisinin neden kaybolduğunu anlayamaz ve bunu uygulamanın hatası sanabilir. Listeden çıkarmaya kendisi karar vermeli.

**2. Bunun için telefonda hangi bilgileri saklardım?**

- **İlanın bilgileri:** Bağlantı yokken ilanı gösterebilmek için. Yalnızca `id` saklasaydım ekran boş kalırdı.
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

**Karar:** Maaş aralığını "TL" ile yazıyorum. Maaş yoksa listede hiç göstermiyorum, detayda "Belirtilmemiş" yazıyorum (`src/utils/format.ts`, `src/components/JobDetail.tsx`).

**Neden:** API yalnızca en düşük ve en yüksek tutarı gönderiyor, para birimini göndermiyor. Bütün ilanlar Türkiye'deki şehirlerde olduğu için TL varsaydım. İlanların 202'sinde maaş yok; her ilanda "Belirtilmemiş" yazmak listeyi kalabalıklaştırırdı.

**Alternatif:** Para birimi yazmadan yalnızca sayıları göstermek.

**Bedeli:** Başka para birimiyle bir ilan eklenirse yanlış görünür.

## Ek özellikler

### Çalışma şekline göre filtre

**Karar:** Tam zamanlı, yarı zamanlı ve staj ilanları arama ve şehirle birlikte süzülebiliyor. API bu filtreyi desteklemediği için 50'lik sayfalar istiyorum ve en az 20 uygun ilan bulunana ya da liste bitene kadar devam ediyorum (`src/api/jobs.ts`).

**Neden ekledim:** Staj arayan biri 500 ilanın içinden yaklaşık 100 staj ilanını tek tek ayıklamak zorunda kalıyordu.

**Kazandırdığı:** Yalnızca ekrana inmiş ilanları süzseydim liste neredeyse boş görünebilirdi; böyle her adımda dolu bir liste geliyor.

**Alternatif:** API'ye `workType` parametresi eklemek. Doğrusu bu olurdu ama API'yi değiştirmemem gerekiyordu.

**Bedeli:** Bir adım birden fazla istek gerektirebiliyor. Kesin ilan sayısı liste bitene kadar bilinmediği için başlıkta "20+ ilan" gibi yazıyor. API'ye yeni bir çalışma şekli eklenirse filtreye elle eklenmesi gerekiyor.

### Kullanıcının kendi şehir listesi

**Karar:** Hangi şehirlerin hangi sırayla görüneceğini kullanıcı seçiyor (`src/app/cities.tsx`, `src/store/myCities.ts`). Seçim yapmadıysa bütün şehirler çıkıyor. Sıra, ana ekrandaki şeritte şehre basılı tutup yana sürükleyerek de değişiyor (`src/hooks/useTabDrag.ts`). Şehir tutulunca öne çıkıyor ve telefon hafifçe titriyor (`expo-haptics`); böylece sürüklemenin başladığı parmak şehrin üstünü kapatsa da anlaşılıyor.

**Neden ekledim:** Çoğu kişi iki üç şehirde iş arıyor; ilgilenmediği şehirleri her seferinde kaydırarak geçmesin istedim.

**Kazandırdığı:** Hava durumu uygulamalarındaki gibi, ilgilenilen şehirlere tek kaydırmayla ulaşılıyor.

**Alternatif:** Sürükleyerek sıralama için hazır bir kütüphane kullanmak. İki liste de kısa olduğu için React Native'in kendi dokunma olayları yetti (`src/components/CityOrderList.tsx`).

**Bedeli:** Listeyi bir kez düzenleyen kullanıcıya API'ye sonradan eklenen şehirler kendiliğinden görünmüyor, "Şehir ekle" bölümünden seçmesi gerekiyor. Düzenleme ekranında liste ekrandan uzun olursa sürüklerken sayfa kendiliğinden kaymıyor; ana ekrandaki şerit kayıyor. Basılı tutma ekranda yazmadığı için fark edilmeyebilir, düzenleme ekranı bu yüzden duruyor.

### Aramaya yazılan şehrin tanınması

**Karar:** Üstten bir şehir seçilmemişken aramada bir şehir adı geçerse onu ayırıp API'ye şehir filtresi olarak gönderiyorum (`src/utils/search.ts`).

**Neden ekledim:** API yazılanı tek parça olarak arıyor, bu yüzden "izmir mobil" hiç sonuç vermiyordu.

**Kazandırdığı:** "izmir mobil" ve "eskisehir" gibi aramalar sonuç buluyor.

**Alternatif:** Kullanıcıdan şehri her zaman üstten seçmesini beklemek.

**Bedeli:** Yalnızca şehir adları için çalışıyor; "gelistirici" yazınca "geliştirici" bulunmuyor.

### Kaldırılan favorinin etiketlenmesi

**Karar:** Favoriler ekranı her açıldığında kayıtlı ilanları API'ye soruyorum. 410 gelirse ilanı silmeyip "Yayından kaldırıldı" diye etiketliyorum, bağlantı yoksa bunu üstte yazıyorum (`src/hooks/useFavoritesCheck.ts`, `src/hooks/useJob.ts`).

**Neden ekledim:** Zeynep'in durumu favorilerin asıl sorunu: telefondaki kayıt ile sunucudaki gerçek zamanla ayrışıyor.

**Kazandırdığı:** Kullanıcı kapanmış bir ilanı açık sanmıyor, favorisi de habersiz kaybolmuyor. 500 hatası ilanı kapanmış göstermiyor; bunun testi var.

**Alternatif:** İlanın kapandığını yalnızca detaya girince göstermek.

**Bedeli:** API'de toplu sorgu olmadığı için her favoriye bir istek gidiyor. Çok sayıda favorisi olan bir kullanıcı için API'ye toplu kontrol adresi eklenmesi gerekir.

### Favori ilan detayının bağlantı yokken açılması

**Karar:** Listeden bir ilan favorilere eklenince detayını da indirip favori kaydına yazıyorum (`src/components/FavoriteButton.tsx`, `src/hooks/useJob.ts`). Detay ekranı favorilerde bu kaydı hemen gösteriyor, sunucudan cevap gelince güncelliyor. Bağlantı yoksa veya sunucu hata verirse kayıt, üstünde bir notla ekranda kalıyor. İlanın kaldırıldığı daha önce öğrenildiyse kayıt yerine "Bu ilan yayından kaldırıldı" mesajı çıkıyor (`src/app/job/[id].tsx`).

**Neden ekledim:** Favoriler bağlantı yokken listeleniyordu ama birine dokununca hata çıkıyordu. Kullanıcı ilanı tam da sonra okumak için kaydediyor.

**Kazandırdığı:** Kaydedilen ilan yolda, bağlantı yokken de baştan sona okunabiliyor.

**Alternatif:** Detayı yalnızca kullanıcı ilanı açınca saklamak. O zaman listeden eklenen favoriler bağlantı yokken açılmazdı.

**Bedeli:** Listeden her favori ekleme fazladan bir istek gönderiyor. Bu istek başarısız olursa detay, Favoriler ekranı bağlantı varken açılana kadar eksik kalıyor. İlan yeni kaldırıldıysa eski bilgiler, sunucunun cevabı gelene kadar kısa süre görünüyor.

### Şehir sahnesi

**Karar:** Listenin üstüne, seçilen şehre göre değişen bir gece sahnesi koydum: İstanbul'da Galata Kulesi, Bursa'da Uludağ gibi. Sahneyi yana kaydırınca sıradaki şehre geçiliyor. Çizimler `react-native-svg` ile yapılıyor (`src/components/CityPager.tsx`, `src/components/CityScene.tsx`).

**Neden ekledim:** Kullanıcı önce şehre göre seçim yapıyor. Hangi şehirde olduğunu ve orada kaç ilan bulunduğunu kullanıcı okumadan fark etsin istedim.

**Kazandırdığı:** Uygulamaya kendine ait bir görünüm veriyor. Resim dosyası olmadığı için her ekran boyutunda net duruyor.

**Alternatif:** Düz bir başlık veya hazır şehir fotoğrafları. Şehir seçimi için de açılır liste kullanılabilirdi. 8 şehir olduğu için şerit yetti, seçim de tek dokunuşla yapılıyor. Şehir sayısı çok artarsa aramalı bir liste gerekir.

**Bedeli:** Üstte yer kaplıyor; bu yüzden liste kaydırılınca ve arama yapılırken küçülüyor. API'ye yeni bir şehir eklenirse ona özel yapı çıkmıyor, yalnızca genel şehir görünüyor; her yeni şehir için elle çizim gerekiyor. Uygulama tek bir temayla geliyor, telefonun koyu tema ayarını izlemiyor.
