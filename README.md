# Sıradaki 📚🎬📝

Okumak istediğin kitaplar, izleyeceğin filmler, çözmen gereken test kitapları…
Hepsini **bölümlere** ayır, **sırala**, **bitiş tarihi** ver ve **takvimde** gör.

Kurulum gerektirmez: düz HTML + CSS + JavaScript. Veriler tarayıcında (localStorage) saklanır.

## Nasıl çalıştırılır?

- **En kolayı:** `index.html` dosyasını tarayıcıda aç.
- **Telefonda uygulama gibi kullanmak için:** GitHub Pages'i aç
  (Repo → Settings → Pages → Branch seç → Save). Sonra verilen adresi telefonda açıp
  “Ana ekrana ekle” de. İnternet yokken de açılır.
- Yerelde sunucuyla: `python3 -m http.server` → http://localhost:8000

## Özellikler

**Bölümler**
- İstediğin kadar bölüm oluştur (ad, simge, renk, tür).
- Türler: Kitap, Film / Dizi, Test kitabı, Genel. Tür; kapak aramasını ve ilerleme birimini
  (sayfa / bölüm / test / adım) belirler.
- Ana sayfada her bölümün kartı: ilerleme çubuğu, “Sıradaki: …”, kapak önizlemeleri.

**Sıralı liste**
- 1, 2, 3… diye numaralı sıra; tutup **sürükleyerek** sırayı değiştir (fare ve dokunmatik).
- Her öğede kapak resmi, ad, bitiş tarihi, ilerleme, puan ve not.
- Hızlı ekleme: adı yaz, Enter'a bas. Kitap/film ise **kapağı internetten otomatik bulur**
  (Google Books, Open Library, iTunes — API anahtarı gerekmez).
- Kapağı elle seçmek, telefondan/bilgisayardan resim yüklemek ya da bağlantı yapıştırmak da mümkün.
- ✓ ile tamamla → “Tamamlananlar” bölümüne iner (geri alınabilir).
- Arama ve sıralama (benim sıram / bitiş tarihi / isim).
- **Raf görünümü:** Listenin yanındaki düğmeyle kapaklar ahşap bir kitaplık rafına dizilir. Sıra numarası,
  yaklaşan/geciken tarih ve ilerleme kapağın üstünde görünür. Her bölüm seçtiğin görünümü hatırlar.

**Tarihler ve takvim**
- “Şu tarihe kadar bitecek” bitiş tarihi; hızlı seçim: Bugün, Yarın, 1 hafta, 1 ay.
- “3 gün kaldı”, “Yarın”, “2 gün gecikti” gibi renkli uyarılar.
- Aylık takvim: tüm bölümlerin teslimleri renkleriyle bir arada. Bölümleri tek tıkla gizle/göster.
- Bir güne tıkla → o günün listesi ve “Bu güne ekle” düğmesi; altta ayın ajandası.
- Ana sayfada “Yaklaşan bitiş tarihleri” ve gecikmiş sayısı.

**Notlar**
- Ayrı “Notlar” sekmesi: başlık + metin, renkli not kartları.
- Önemli notları 📌 sabitle, notlarda ara.
- Yazdıkça otomatik kaydedilir; silinen not “Geri al” ile geri gelir.

**Diğer**
- Açık / koyu tema (sistem ayarını da takip eder).
- Yedeği indir / yedekten yükle (JSON) — başka cihaza taşımak için.
- Telefona uygun tasarım, çevrimdışı çalışma (PWA).

## Geliştirilmiş fikir (prompt)

> Kişisel bir “sıradaki işler” uygulaması yap. Kullanıcı kendi bölümlerini oluşturabilsin
> (ör. Okunacak kitaplar, İzlenecek filmler, Çözülecek test kitapları); her bölümün adı,
> simgesi, rengi ve türü olsun. Bir bölüme girince öğeler 1'den başlayarak numaralı bir
> sırada alt alta listelensin; her satırda numara, kapak resmi ve ad görünsün, sıra
> sürükle-bırak ile değiştirilebilsin. Her öğeye “şu tarihe kadar bitecek” bitiş tarihi,
> ilerleme (sayfa/test sayısı), not ve puan eklenebilsin; tamamlananlar işaretlenip
> ayrı gösterilsin. Kitap ve filmlerin kapakları adından otomatik bulunsun.
> Ayrı bir takvim sayfasında tüm bölümlerin bitiş tarihleri renklerle bir arada görünsün,
> yaklaşan ve geciken işler vurgulansın. Türkçe, telefona uygun, açık/koyu temalı olsun;
> veriler cihazda saklansın ve yedeklenebilsin.

## İleride eklenebilecekler

- Hatırlatma bildirimleri (tarih yaklaşınca)
- Cihazlar arası senkron (hesap + bulut)
- Takvimde öğeyi sürükleyip tarihini değiştirme
- İstatistikler: bu ay kaç kitap bitti, kaç test çözüldü
