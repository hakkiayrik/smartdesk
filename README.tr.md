# SmartDesk

[English](README.md) · **Türkçe**

SmartDesk, eski bir tableti veya masaüstü tarayıcısını kişisel panoya dönüştürür. Takvimi, notları, görevleri, sayaçları ve isteğe bağlı haber akışını üç sayfada düzenleyebilirsiniz. Bekleme İstasyonu, saati seçtiğiniz tek bir kartla birlikte gösterir.

![Koyu temada takvim, hava durumu, namaz vakitleri ve örnek haber akışı](SmartDesk.png)

Ekran görüntülerindeki haberler, hava ve vakit değerleri örnektir. [Açık tema](SmartDesk-Gunduz.png) · [Pano düzeni](SmartDesk-Duzen.png) · [Haber kaynağı](SmartDesk-Haber.png) · [Bekleme İstasyonu](SmartDesk-Bekleme.png)

## Hızlı başlangıç

Node.js 18.19 veya üzeri ve npm gerekir. Desteklenen bir LTS sürümünü tercih edin. Proje dizininde aşağıdaki komutu çalıştırıp tarayıcıda [yerel panoyu](http://127.0.0.1:8787/) açın. İlk kurulumda ve bağımlılıklar değiştiğinde kilit dosyasındaki paketleri kurun.

```sh
npm ci --omit=dev --ignore-scripts
SMARTDESK_HOST=127.0.0.1 node server.cjs
```

**Güvenlik** — SmartDesk güvenilir bir yerel ağ için tasarlanmıştır. HTTP şifreleme sağlamaz. Sunucuyu doğrudan internete açmayın, port yönlendirmesi yapmayın. Ağa erişen cihazlar eşleştirme olmadan panoyu açabilir, hava durumu, fiyatlar ve akış gibi veri servislerini çağırabilir. Eşleştirme özel pano verilerine ve bağlı hizmetlere erişim verir. Kaynak kodunu paylaşırken çalışma dizininin tamamını sıkıştırmayın. Eşleştirme bilgileri, anahtarlar, ölçümler ve yedekler içerebilen `.smartdesk/` dizinini gizli tutun.

## Ubuntu sunucusunda kullanma

Projeyi `~/smartdesk` konumuna yerleştirin. Sunucu varsayılan olarak yalnızca kendi cihazından erişilebilir. Aynı ağdaki bir tabletten erişmek için aşağıdaki kurulumda Ubuntu bilgisayarın yerel IPv4 adresini girin. Adresi `hostname -I` ile kontrol edebilirsiniz. Mevcut bir ayarı korumak için adresi boş bırakın.

```sh
cd ~/smartdesk
npm ci --omit=dev --ignore-scripts
mkdir -p ~/.config/systemd/user .smartdesk
chmod 700 .smartdesk
read -r -p 'Yerel IPv4 adresi (isteğe bağlı) ' yerel_ip
if [ -n "$yerel_ip" ]; then
  (umask 077 && printf 'SMARTDESK_HOST=%s\n' "$yerel_ip" > .smartdesk/server.env)
fi
install -m 600 smartdesk.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now smartdesk
systemctl --user restart smartdesk
journalctl --user -u smartdesk -n 10
```

Servis Node.js için `/usr/bin/node` yolunu kullanır. Farklı bir kurulumda servis dosyasındaki yolu güncelleyin. Günlükteki adresi aynı yerel ağdaki iPad’de Safari ile açın. **Paylaş → Ana Ekrana Ekle → Ekle** yolunu izleyin. Ubuntu sunucusu çalışırken Mac kapalı olabilir.


**Ana Pano**, **Çalışma** ve **Ev** arasında üstteki sekmelerle veya sağa ve sola kaydırarak geçin. Haberler kartını kaydırmak haber değiştirir. Her sekmenin kartları ve sıralaması ayrıdır. Bir kartı farklı sayfalara da ekleyebilirsiniz. Aynı kartın içeriği ve genişlik ayarı tüm sayfalarda ortaktır. Saat ve tema da ortaktır. Açık sekme bu cihaza özeldir.

Aynı adreste kayıtlı önceki pano ilk açılışta üç sayfaya dağıtılır. Eski tarayıcı kaydı korunur. Başka adreste veya başka bir tarayıcıda saklanan kayıtlara otomatik erişilemez.

### Dil / Language

**Panoyu düzenle → English** ile İngilizceye geçin. **Edit dashboard → Türkçe** ile Türkçeye dönün. Tercih her tarayıcı için ayrıdır. Dil değiştiğinde sayfa yenilenir. Kişisel kayıtlar ve dış kaynakların içeriği çevrilmez. Saat dilimi Türkiye saati olarak kalır.

To use SmartDesk in English, open **Panoyu düzenle → English**. The language setting is local to this browser. Use **Add widget → Google Calendar** for a read-only agenda and **Synced → Add device via QR code** to pair a second device.

### Bekleme İstasyonu

**Panoyu düzenle → Bekleme İstasyonu** seçeneği siyah zemin üzerinde saati ve tek bir kartı yan yana açar. Dar telefonlarda dikey kullanım için saat üstte, kart altta yer alır. Saate dokunarak analog ve dijital arasında geçiş yapın. Saat, panodaki Türkiye saati düzeltmesini kullanır.

Sağdaki kartı yukarı veya aşağı kaydırın. Sağ kenardaki oklar, fare tekerleği ve klavyedeki yukarı ve aşağı ok tuşları da kartı değiştirir. Uzun listeleri kaydırırken listenin sonuna veya başına ulaştıktan sonra bir kez daha kaydırın. Haber kartında yatay kaydırma haber değiştirir. Takvimde ay okları ve güne dokunarak etkinlik ekleme çalışır.

Üç panoda açık olan kartlar sırayla birer kez gösterilir. Sağ üstteki ayarlar simgesinden **Klasik pano** seçeneğine dönerek kart ekleyebilir veya çıkarabilirsiniz. Seçilen görünüm, saat biçimi ve son kart yalnızca o tarayıcıda saklanır. Bekleme görünümü elle açılır ve cihazın otomatik ekran kilidi ayarını değiştirmez.

### Cihaz bağlama ve yedekleme

1. Ubuntu terminalinde veya SSH oturumunda `cd ~/smartdesk && ./bagla` çalıştırın. Yerel ağ adresi tanımlıysa terminaldeki QR kodunu yeni cihazın kamerasıyla tarayıp açılan sayfada **Cihazı bağla** düğmesine dokunun. QR okunmuyorsa aşağıdaki elle giriş yöntemini kullanın.
2. Önce mevcut notlarınızın bulunduğu cihazda **Cihazı bağla** simgesine dokunup sekiz haneli kodu girin. Kod tek kullanımlıktır. On dakika veya beş hatalı deneme sonunda geçersiz olur. HTTP iletişimi şifrelenmez. Kodu ve site verilerini koruyun.
3. **Eşitlendi** yazısını bekleyin. Her ek cihaz için yeni kod üretin. İlk bağlantıda iki farklı pano varsa kullanmak istediğiniz sürümü seçin. Mevcut sunucu kayıtlarını indirmek için **Sunucudaki panoyu al** düğmesine basın. Farklı sürümler otomatik birleştirilmez. Sunucudan alınan kopya eskisinin üzerine yazılmadan önce yerel pano tarayıcıda `smartdesk.before-sync` anahtarına kaydedilir.
4. Eşlenen cihazlar tek bir ortak pano üzerinde okuma ve yazma yetkisine sahiptir. Notlar, görevler, takvim, elle girilen ölçümler, sayaçlar, namaz konumu ve düzen paylaşılır. Tarayıcı dili, hava durumu, RSS adresi, haber başlıkları, cihaz saati düzeltmesi ve oturum anahtarı paylaşılmaz. Değişiklikler kaydedilince sunucuya gönderilir. Diğer cihazlar açıkken yaklaşık 15 saniyede bir kontrol eder. Çevrimdışı değişiklikler tekrar bağlanınca gönderilir.
5. **Bağlantıyı kes** cihazdaki yerel kopyayı korur. Kayıp cihazlar için Ubuntu’da `cd ~/smartdesk && ./bagla revoke` tüm cihaz anahtarlarını geçersiz kılar. İptal, başka bir cihazda önceden kaydedilmiş yerel veriyi silmez.

**Başka bir cihaz eklemek için** eşleştirilmiş panoda **Eşitlendi → QR koduyla cihaz ekle** seçeneğini kullanın. Aynı ağdaki yeni cihazla kodu tarayıp bağlantıyı onaylayın. Kod yerel sunucuda üretilir. Kod 10 dakika içinde bir kez kullanılabilir. Yeni kod üretmek önceki kodu geçersiz kılar. Ekran görüntüsünü paylaşmayın. QR kodunu gören biri panoya ve bağlı hizmetlerin verilerine erişebilir. İlk bağlantıda tarayıcıyı seçerken Safari ve ana ekran uygulamasının farklı depolama alanları kullanabileceğini unutmayın. QR bir tarayıcı açıyorsa ve kurulu uygulamayı eşleştirmek istiyorsanız sayısal kodu uygulamaya girin.

Ubuntu'daki `~/smartdesk/.smartdesk/desk/` dizinini paylaşmayın. `board.json` güncel panodur. `backups/` içinde son 20 kayıt ile değişiklik olan son 30 günün son sürümleri korunur. Yeni kayıt yoksa aynı veri tekrar kopyalanmaz. Bunlar aynı disktedir. Disk arızasına karşı başka bir ortama ayrıca şifreli yedek alın. Önceki bir kaydı geri almak için aşağıdaki komutları Ubuntu’da çalıştırın. Geri yükleme yeni bir sürüm oluşturur.

```sh
cd ~/smartdesk
ls .smartdesk/desk/backups
# Listeden dosya adını .json uzantısı olmadan girin
read -r surum
systemctl --user stop smartdesk
node desk.cjs restore "$surum"
systemctl --user start smartdesk
```

### Google Takvim

**Widget ekle → Google Takvim** ile salt okunur ajandayı istediğiniz panoya ekleyin. Klasik **Takvim** kartındaki kişisel etkinlikleriniz ayrı kalır. SmartDesk Google hesabınızda etkinlik oluşturmaz veya düzenlemez.

1. Bilgisayarda Google Takvim’i açın. **Ayarlar → Takvimlerimin ayarları → Takvim adı → Takvimi entegre et** bölümünden **iCal biçimindeki gizli adres** bağlantısını kopyalayın. [Google’ın yardım sayfası](https://support.google.com/calendar/answer/37648?hl=tr) bağlantının nerede olduğunu açıklar. İş veya okul hesaplarında yönetici bu seçeneği kapatabilir. Takviminizi herkese açmanız gerekmez.
2. Sunucudaki proje dizininde `./bagla calendar` çalıştırın. Adresi yalnızca gizli giriş alanına yapıştırıp Enter’a basın. Adresi komut satırı argümanına, tarayıcıya, sohbete veya Git’e yazmayın. Bağlantı doğrulandıktan sonra adres sunucuda `.smartdesk/desk/gcal.json` dosyasında saklanır.
3. Cihazı eşleştirin. Kartın yenile simgesine dokunun. Bugün dahil yedi takvim günündeki devam eden ve yaklaşan ilk 100 etkinlik Türkiye saatiyle gösterilir. Tüm gün etkinlikleri ve tekrarlar desteklenir. Sunucu, kart açıkken takvimi yaklaşık beş dakikada bir günceller. Akış boyutu en fazla 8 MB olabilir.
4. Bağlantıyı kaldırmak için `./bagla calendar off` çalıştırın. Açık panoları yenileyin. Adres başkasının eline geçtiyse Google Takvim’de gizli adresi sıfırlayın.

**Gizlilik** — Tüm eşleştirilmiş cihazlar etkinlik başlıklarına ve saatlerine erişebilir. SmartDesk açıklamaları, konumları, katılımcıları veya gizli adresi tarayıcıya göndermez. Etkinlikler ortak pano dosyasına ve yedeklerine eklenmez. Yerel ağdaki HTTP trafiği şifreli olmadığından yalnızca güvendiğiniz ağ ve cihazları kullanın.

### Todoist ve fiyatlar

SmartDesk, Todoist tarafından oluşturulmamıştır, Todoist ile bağlantılı değildir ve Todoist tarafından desteklenmemektedir. Yalnızca kendi sunucunuzda kendi kişisel API anahtarınızı kullanın. Eşleştirilmiş tüm cihazlar bağlı hesabın görevlerini görebilir. Başkalarına hizmet sunan bir sürüm için [OAuth](https://developer.todoist.com/) kullanın.

- **Çalışma → Todoist** eşleştirilmiş cihazlarda bugünkü ve gecikmiş ilk 100 görevi gösterir. Başkasına atanmış görevler hariçtir. Görev bağlantısı Todoist’i açar. SmartDesk bu görevlerde değişiklik yapmaz. Ubuntu’da `cd ~/smartdesk && ./bagla todoist` çalıştırıp [Todoist API anahtarını](https://www.todoist.com/help/todoist/integrations/find-your-api-token-Jpzx9IIlB) gizli alana girin. Anahtar doğrulandıktan sonra yalnızca sunucuda tutulur. Kart açıkken yaklaşık dakikada bir yenilenir.
- **Ev → Döviz ve altın** kartı [Trunçgil Finans](https://finans.truncgil.com/docs/) verilerinden USD, EUR ve gram altın alış ve satış fiyatlarını TL olarak, değişimi yüzde olarak gösterir. Beş dakikada bir yenilenir. Kaynak zamanı ve eski veri uyarısı kartta görünür.

### Xiaomi sıcaklık ve nem sensörü

**Ev → Oda iklimi** kartına elle sıcaklık ve nem girilebilir. Otomatik okumalar için Ubuntu’da BLE destekli bir adaptör ve EBE0CCC1 bildirimlerini destekleyen bir termometre gerekir. [MHO-C401 ölçüm biçimi](https://github.com/OzzyCzech/MHO-C401) için hazırlanmıştır. Ürün adı tek başına donanım ve yazılım uyumluluğunu garanti etmez. BLE adaptörü hazır olduğunda Ubuntu'da şu komutları çalıştırın.

```sh
sudo apt install bluez python3-bleak python3-dbus
sudo systemctl enable --now bluetooth
cd ~/smartdesk
./bagla sensor
```

Kendi sensörünüzü listeden seçin veya sensörün Bluetooth adresini girin. İlk ölçüm başarılı olunca beş dakikalık zamanlayıcı kurulur. Tarayıcıdan cihaz seçimi veya Bluetooth izni gerekmez. En yeni otomatik ya da elle girilmiş ölçüm gösterilir. Otomatik okuma 15 dakikadan eskiyse son kayıt olarak işaretlenir. Durumu `journalctl --user -u smartdesk-sensor -n 20` ile kontrol edin. Durdurmak için `systemctl --user disable --now smartdesk-sensor.timer` çalıştırın.

### Servis yönetimi

Uygulama Ubuntu’da `~/smartdesk` dizininde çalışır. Kullanıcı servisi `~/.config/systemd/user/smartdesk.service` dosyasında tanımlıdır. Oturum kapandıktan sonra da çalışmasını isterseniz sisteminizin izinleri doğrultusunda `loginctl enable-linger "$USER"` kullanabilirsiniz. SSH ile bağlandıktan sonra durum, günlük ve yeniden başlatma komutlarını kullanabilirsiniz.

```sh
systemctl --user status smartdesk
journalctl --user -u smartdesk -n 50
systemctl --user restart smartdesk
```

Sunucunun yerel IP adresi değişirse `.smartdesk/server.env` içindeki `SMARTDESK_HOST` değerini güncelleyin ve `systemctl --user restart smartdesk` çalıştırın.

## Mac üzerinden iPad’de açma

1. Mac ile iPad’i aynı Wi-Fi ağına bağlayın.
2. Sunucu çalışmıyorsa Mac’te `SmartDesk.command` dosyasını çift tıklayın. Terminal’den başlatmak için proje klasöründe `node server.cjs` çalıştırabilirsiniz. İlk kullanımdan önce proje klasöründe `npm ci --omit=dev --ignore-scripts` çalıştırın.
3. Terminal’de görünen adresi iPad Safari’de açın. Sunucuyu durdurmak için Terminal’de Control + C tuşlarına basın.
4. Safari’nin araç çubuğunda **Paylaş → Ana Ekrana Ekle → Ekle** yolunu izleyin. SmartDesk’in içindeki paylaş simgesi kurulum rehberini gösterir.
5. Mac açıkken iPad’in ana ekranındaki SmartDesk simgesine dokunun. Sağ üstteki bulut düğmesi bu pencerenin çevrimdışı durumunu gösterir. **Çevrimdışı kullanıma hazır** yazısını bekleyin. Yeni sürüm hazırsa **Panoyu yenile** düğmesine dokunun.
6. Cihazda kontrol etmek için iPad’in Wi-Fi bağlantısını kısa süreliğine kapatıp SmartDesk’i tamamen kapatın ve ana ekrandan tekrar açın. Açılmazsa Wi-Fi bağlantısını geri açıp aynı adrese bağlanın. Safari verilerini silmek notları ve çevrimdışı kopyayı kaldırabilir.

Bu sürüm [ana ekrandan tam ekran açılan bir web uygulamasıdır](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html). Durum göstergesi, iPad’in yerel sayfa dosyalarını saklayıp saklamadığını bildirir. Kişisel kayıtlar ayrı tutulur. Mac kapalıyken müzik kontrolü kullanılamaz.

Mac'in yerel ağ adresi değişirse başlangıç komutunun gösterdiği yeni adresi kullanın. Mümkünse aynı adresi koruyun. Kayıtlar her tarayıcı ve site adresine özeldir. Ana ekran ve Safari farklı kayıt alanları kullanabilir.

## Kullanım

- **Widget ekle** ile panoda görünmeyen araçları ekleyin. Her türden bir widget her sayfaya bir kez eklenebilir. Saat her zaman üstte durur.
- **Saat ve takvim** namaz vakitleriyle aynı Türkiye saatini (UTC+3) kullanır. SmartDesk açılışta ve 15 dakikada bir sunucunun saatiyle iPad’in saati arasındaki farkı kontrol eder. Çevrimdışıyken son kaydedilen düzeltme kullanılır. iPad’in saatini elle değiştirirseniz sunucu saati doğruyken aynı Wi-Fi ağında panoyu yenileyin. SmartDesk iPad’in sistem saatini değiştirmez.
- **Kartları taşıma** için iPad’de kartın başlığına kısa bir süre basılı tutun. Kartın adı parmağınızın yanında göründüğünde istediğiniz konumdaki karta sürükleyip bırakın. Bilgisayarda başlığı fareyle sürükleyebilirsiniz.
- **Panoyu düzenle** bölümünde her kart için **Kutu** veya **Tam genişlik** seçin. Tam genişlikteki kart tek satır kaplar. Aynı satırda iki kutu varsa genişliği eşit paylaşır. Sıralamayı soldaki noktalı tutamaçlarla veya oklarla da değiştirebilirsiniz. Sıra ve boyutlar eşleştirilmiş cihazlarda paylaşılır. Eksi düğmesi kartı gizler ve içeriğini korur. **Örnekleri temizle** ile başlangıçtaki örnek görev ve notları kaldırabilirsiniz.
- **Takvim** üzerinde bir güne dokunarak o güne etkinlik ekleyin. Noktalı günlerde kayıt vardır. Ay adına dokunarak bugüne dönün.
- **Yapılacaklar** kartında daireye dokunarak görevi işaretleyin. Göreve veya nota dokunarak düzenleyin ya da silin. Uzun listeleri kart içinde kaydırın.
- **Odak sayacı** başlangıçta 25 dakikadır. Karttaki ayar simgesinden 1 ile 99 dakika arasında süre belirleyin. Süre dolunca kartta “Bitti!” görünür. Sesli bildirim yoktur.
- **Namaz vakitleri** ilk açılışta İstanbul, Pendik için gelir. Karttaki yer adına dokunarak il ve ilçeyi değiştirebilirsiniz. Vakitler Türkiye saatine göredir. Yatsıdan sonra ertesi günün imsak vaktine kalan süre görünür. İlk açılışta internet gerekir. Güncel tablo [EzanVakti](https://ezanvakti.emushaf.net/) üzerinden alınır ve tarayıcıda saklanır. Son on güne girildiğinde tablo yenilenir. Çevrimdışıyken eldeki günler kullanılabilir.
- **Hava durumu** kartında [Open-Meteo](https://open-meteo.com/) verileri 15 dakikada bir yenilenir. Varsayılan konum yaklaşık Pendik merkezidir. Cihazın GPS konumuna erişilmez. Namaz vakitleri konumundan bağımsızdır. Bağlantı kesildiğinde en son kayıt saatiyle gösterilir. Hem klasik panoda hem de Bekleme İstasyonu’nda simge hava koşullarına göre hareket eder. Açık ve parçalı bulutlu havalarda gündüz güneş, gece ay görünür. Tarayıcı cihazın **Hareketi Azalt** tercihini destekliyorsa bu tercih açıkken simgeler sabit kalır.
- **Oda iklimi** kartında **Ölçüm gir** ile nem ve sıcaklığı kaydedebilirsiniz. Otomatik okumalar için yukarıdaki Xiaomi kurulumunu kullanın.

### İsteğe bağlı haber akışı

1. **Widget ekle → Haberler → Kaynak ekle** yolunu izleyin. Eski panoda kart zaten varsa doğrudan **Kaynak ekle** düğmesine dokunun.
2. Kullanma izniniz olan herkese açık bir RSS veya Atom akışının doğrudan HTTPS adresini girin. **Kaydet** akışı kontrol eder. Akış okunamazsa önceki adres korunur.
3. Başlığa veya **Detay** düğmesine dokununca haber yayıncının sitesinde açılır. Sağ ve sol oklarla ya da kaydırarak haber değiştirin. Duraklatma simgesi 10 saniyelik otomatik geçişi durdurur.
4. Kartın sağ üstündeki ayarlar simgesiyle adresi değiştirebilir veya **Kaynağı kaldır** ile silebilirsiniz. Kartı gizlemek kaynak ayarını silmez.

Yeni kurulumda haber kartı kapalıdır. Hazır yayıncı yoktur. Adres yalnızca o tarayıcıda saklanır. SmartDesk sunucusu akışı almak için adresi her istekte geçici olarak alır. Parola, özel abonelik bağlantısı veya anahtar içeren URL kullanmayın. Akışın XML yanıtı tarayıcıda işlenir. Kart yayın adını, en fazla 20 başlığı, haber bağlantılarını ve varsa yayın saatlerini bellekte tutar. Haber görsellerini ayrıca indirmez, özetleri göstermez ve akışı diske kaydetmez. Kart görünürken yaklaşık 10 dakikada bir yenilenir.

Sunucu yalnızca genel IPv4 adresine çözümlenen alan adlarını, standart HTTPS portunu ve en fazla 1 MB boyutunda UTF-8 akışları kabul eder. Yönlendirmeleri izlemez. Gerekirse yayıncının son akış adresini girin. RSS ve Atom için mutlak HTTP veya HTTPS haber bağlantıları gerekir.

## Arka plan

**Panoyu düzenle** menüsündeki **Otomatik** modu varsayılan olarak seçilidir. Pano Pendik’te gün doğarken açık, gün batarken koyu temaya geçer. İsterseniz **Açık** veya **Koyu** seçerek görünümü sabitleyebilirsiniz. Seçim tarayıcıda saklanır.

Koyu görünüm etkinken tema düğmelerinin altında renk seçenekleri belirir. **Varsayılan**, **Gece mavisi**, **Mor**, **Zümrüt**, **Bordo** ve **Grafit** arasından seçim yapın. Bu renk yalnızca bu tarayıcıda saklanır. Otomatik modda gün batınca tekrar uygulanır. Açık görünüm ve Bekleme İstasyonu etkilenmez.

**Hava durumuna göre renklendir** ayarı her üç modda da kullanılabilir. Hava durumu kartı gizli olsa bile renkler Pendik’in hava koşullarını takip eder. 90 dakikadan eski hava bilgisi varsa o anki temanın nötr renkleri kullanılır. [Open-Meteo](https://open-meteo.com/en/docs) üzerinden alınan gün doğumu ve batımı saatleri yedi gün için kaydedilir. Kayıtlı tarihler dışında otomatik geçiş için Pendik’e göre yaklaşık mevsimsel saatler kullanılır.

Widget’lar fotoğraf olmadan yarı saydam renk katmanlarıyla buzlu cam görünümü kazanır. Tarayıcı destekliyorsa arka plan bulanıklığı da uygulanır.

## Mac müzik kontrolü

1. Mac’te `SmartDesk.command` çalışırken `Muzik.command` dosyasını açın. İlk kurulumda yardımcı programı derlemek için Mac’te Xcode komut satırı araçları gerekir.
2. macOS isterse **Sistem Ayarları → Gizlilik ve Güvenlik → Erişilebilirlik** bölümünde izin isteyen uygulamayı kontrol edin. [Apple’ın izin açıklamasını](https://support.apple.com/en-ie/guide/mac-help/mh43185/27/mac/27) inceleyip yalnızca güvendiğiniz uygulamaya izin verin.
3. iPad’den Mac’in yerel sunucu adresine gidin ve SmartDesk yazısının yanındaki nota simgesine dokunun. Terminal’deki altı haneli kod beş dakika ve beş deneme için geçerlidir. Yeni kod için `Muzik.command` dosyasını yeniden açın.
4. Mac’te oynatmayı başlatın. Nota simgesinden önceki parça, oynat/duraklat ve sonraki parça komutlarını gönderebilirsiniz. Hangi oynatıcının tepki vereceğini Mac belirler. Kullanılan uygulamanın medya tuşlarını desteklemesi gerekir.

Mac açık, uyanık ve iPad’le aynı ağda olmalıdır. Sunucu HTTP kullanır. İletim şifrelenmediği için yalnızca güvendiğiniz bir yerel ağda kullanın. Bir seferde tek tarayıcı eşleşir. Yeni bir cihaz eşleştirdiğinizde eski bağlantı geçersiz olur. Bağlantıyı sona erdirmek için **Eşleştirmeyi kaldır** düğmesine dokunun. Eşleştirme bilgilerini içeren `.smartdesk` klasörünü paylaşmayın.

## Saklama ve bağlantı

Pano tarayıcıda saklanır. Eşleştirmeden sonra sunucuya da kaydedilir. Tarayıcı verilerini silmek bunları kaldırabilir. Apple Notlar veya Takvim ile eşitleme yapılmaz. Sunucu pano dosyalarını sunar ve hava durumu ile vakit sorgularını ilgili servislere iletir. Sunucuya erişilemezse tarayıcı servislere doğrudan bağlanmayı dener. Notlar ve elle girilen nem değerleri bu sorgulara eklenmez. Ağdaki diğer cihazlar bu sayfayı açabilir ve eşleştirilmemiş cihazlarda ayrı kayıtlar oluşur.

İlk açılış için sunucu çalışmalıdır. Eski Safari için [Apple’ın çevrimdışı önbellek mekanizmasına](https://developer.apple.com/library/archive/documentation/iPhone/Conceptual/SafariJSDatabaseGuide/OfflineApplicationCache/OfflineApplicationCache.html) uygun bir dosya listesi sunulur. Cihazda çevrimdışı açılış doğrulanmadı. Sayfa yeniden açılmazsa sunucuyu çalıştırıp aynı adresi deneyin.

## Dosyalar

- `index.html`, `style.css` ve `app.js` tarayıcı arayüzünü içerir. JavaScript kodu ES5 sözdizimini kullanır.
- `server.cjs` 8787 numaralı portta çalışır. `SMARTDESK_HOST` tanımlı değilse Mac’in en0 ağ adresini, o da yoksa 127.0.0.1 adresini kullanır. Eski Safari için dosya değişikliklerine göre güncellenen bir önbellek listesi sunar.
- Retro saat sistem yazı tiplerini kullanır. Sayaçlar ve sıcaklık için Outfit Light yerel olarak yüklenir. Lisans [assets/Outfit-LICENSE.txt](assets/Outfit-LICENSE.txt) dosyasındadır.
- `sky.js` hava durumuna göre renkleri hesaplar.
- `media.cjs` eşleştirmeyi yönetir. `media-keys.m` yalnızca üç medya tuşunu gönderir.

## Testler ve lisans

Proje dizininde `node --test *.test.cjs` ile yerel testleri çalıştırın. Testler için güncel bir Node.js LTS sürümü kullanın.

SmartDesk’in özgün kodu ve belgeleri [MIT lisansı](LICENSE) kapsamındadır. Yazı tipi ve dış hizmetler için [üçüncü taraf bildirimlerine](THIRD_PARTY_NOTICES.md) bakın. Hava durumu verileri [Open-Meteo](https://open-meteo.com/) tarafından [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) kapsamında sunulur. Ücretsiz API ticari olmayan kullanımla sınırlıdır.
