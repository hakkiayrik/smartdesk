# Üçüncü taraf bildirimleri

[MIT lisansı](LICENSE) SmartDesk’in özgün kod ve belgelerini kapsar. Aşağıdaki yazı tipi kendi lisansı altında dağıtılır. Harici servislerin verileri, yayıncıların içerikleri ve üçüncü taraf markaları üzerindeki haklar sahiplerine aittir. SmartDesk lisansı bu servisleri kullanma veya içeriklerini yeniden yayımlama izni vermez.

## Paketle dağıtılan yazı tipi

[Outfit Light](assets/clock.woff) — Copyright 2021 The Outfit Project Authors ([Outfit Fonts](https://github.com/Outfitio/Outfit-Fonts)). Yazı tipi [SIL Open Font License 1.1](assets/Outfit-LICENSE.txt) kapsamında sunulmaktadır. Dosyayı dağıtırken bu bildirimi ve lisansı koruyun.

## Sunucu bağımlılıkları

`npm ci` paketleri kilit dosyasındaki sürümlerle kurar. Bağımlılıkların kaynak kodu bu depoda yer almaz. Yeniden dağıtım yaparken paketlerin kendi lisans ve telif bildirimlerini koruyun.

- [ICAL.js](https://github.com/kewisch/ical.js) 2.2.1, [MPL 2.0](https://www.mozilla.org/MPL/2.0/). Sunucuda iCalendar verisini ayrıştırır ve tekrarlanan etkinlikleri hesaplar.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4, MIT, Kazuhiko Arase. QR kodlarını sunucuda yerel olarak oluşturur.

## Çalışma sırasında alınan veriler

| Kaynak | Kullanım ve koşullar |
| --- | --- |
| [Open-Meteo](https://open-meteo.com/) | Hava durumu ve güneş saatleri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır. Sıcaklık ve rüzgâr değerleri yuvarlanır. Hava kodları Türkçe açıklama, simge ve renklere dönüştürülür. Güneş saatleri tema seçimini etkiler. [Atıf koşullarını](https://open-meteo.com/en/licence) koruyun. [Ücretsiz API](https://open-meteo.com/en/terms) ticari olmayan kullanım ve sorgu sınırlarına tabidir. Ticari kullanımdan önce uygun plan ve uç noktayı seçin. |
| [EzanVakti](https://ezanvakti.emushaf.net/) | Diyanet verilerinden namaz vakitleri sağlar. Projede konum adları ve servis kimlikleri bulunur. Vakitler çalışma sırasında alınır. Doğrulama için [Diyanet](https://namazvakitleri.diyanet.gov.tr/) sayfasına bakın. |
| [Trunçgil Finans](https://finans.truncgil.com/) | Kur ve altın fiyatları bilgi amaçlı gösterilir. Verileri yeniden dağıtmadan veya ticari kullanım öncesinde sağlayıcıdan koşulları doğrulayın. |
| [Google Takvim](https://support.google.com/calendar/answer/37648?hl=tr) | Kullanıcının yetkili olduğu tek bir takvimden salt okunur iCalendar akışı alınır. Gizli adresi paylaşmayın. SmartDesk bağımsız bir projedir ve Google tarafından desteklenmez. |
| [Todoist API](https://developer.todoist.com/) | İsteğe bağlı, kişisel kullanım için görev okuma. SmartDesk, Todoist tarafından oluşturulmamıştır, Todoist ile bağlantılı değildir ve Todoist tarafından desteklenmemektedir. [Marka kuralları](https://www.todoist.com/help/todoist/integrations/market-your-todoist-integration-B6C5sCKkn) ve [kullanım şartları](https://www.todoist.com/terms-of-service) geçerlidir. |
| RSS ve Atom | Kullanıcının seçtiği yayıncının şartları geçerlidir. Yalnızca kullanım izniniz olan akışları ekleyin. Örnek ekranlardaki haberler kurgusaldır. |

## Haricen kurulan bileşenler

Node.js ve isteğe bağlı Ubuntu sensör araçları (BlueZ, Bleak ve dbus-python) bu depoda dağıtılmaz. Kendi dağıtımlarındaki lisanslar geçerlidir. Sensör veri biçimi için [MHO-C401 teknik referansına](https://github.com/OzzyCzech/MHO-C401) bakabilirsiniz. macOS medya tuşları için derleme yerel Apple geliştirme araçları ile yapılır.
