# Derici Rent A Car, Amasya

Amasya merkez ve ilçelerinde araç kiralama, filo kiralama ve havalimanı transferi yapan Derici Rent A Car'ın web sitesi.

Tek sayfalık statik bir sitedir (HTML, CSS, JavaScript). Derleme adımı, sunucu tarafı kod ya da veritabanı yoktur. Vercel'de ve PHP/Apache/Nginx çalıştıran her hosting panelinde aynı dosyalarla çalışır.

## Dosyalar

```
index.html          Sayfanın tamamı
style.css           Tasarım
script.js           Araç seçici, hızlı fiyat formu, videolar, transfer haritası
vercel.json         Vercel önbellek ve güvenlik başlıkları
assets/video/       Giriş, transfer ve hakkımızda videoları + kapak görselleri
assets/img/araclar/ Araç fotoğrafları (WebP, şeffaf arka plan)
assets/img/marka/   Amblem ve favicon
assets/img/og.jpg   Paylaşım önizleme görseli
```

## Düzenleme

- **Telefon / WhatsApp:** `index.html` içinde `0541 806 23 27`, `+905418062327` ve `905418062327` geçen yerleri değiştirin. WhatsApp numarası `<body data-whatsapp="...">` özelliğinde de var; form ve araç düğmeleri numarayı buradan alır.
- **Araç eklemek:** Fotoğrafı diğerleriyle aynı biçimde hazırlayıp `assets/img/araclar/` klasörüne WebP olarak koyun:
  - 1200×600 px şeffaf tuval olmalı ve araç yatayda ortada durmalı.
  - Tekerleklerin alt kenarı y=552 px hizasında olmalı. Aracın kendisi en fazla 1060×500 px yer kaplamalı.
  - Gölge görselin içine çizilmeli; CSS gölge eklemiyor.

  Sonra `index.html` içinde `id="aracListe"` listesine bir düğme kopyalayın. `data-ad`, `data-vites`, `data-yakit`, `data-yil` ve `data-img` değerlerini değiştirin. `data-yon` değerini aracın burnu sağa bakıyorsa `sag`, sola bakıyorsa `sol` yapın; araç sahneye bu yöne giderek girer. Formdaki araç listesi kendiliğinden güncellenir.
- **Adres ve harita:** `index.html` içinde iletişim bölümü ve `<iframe>` adresindeki `q=` değeri.

## Yayına alma

**Vercel:** Bu repoyu Vercel'de "Add New → Project" ile içe aktarın. Framework Preset "Other" kalsın; derleme komutu ve çıktı klasörü boş bırakılır.

**Hosting paneli (cPanel, HestiaCP, CyberPanel, aaPanel vb.):** `index.html`, `style.css`, `script.js` ve `assets/` klasörünü alan adının web klasörüne (genelde `public_html`) yükleyin. Klasörde başka bir `index.php` varsa kaldırın, yoksa sunucu önce onu açabilir.

## Görsel kaynakları

- Videolar Pexels lisansıyla kullanılmıştır: Amasya drone çekimleri **Okan Demiray**, yol videosu **Andreas Berget**.
- Araç fotoğrafları ve logo firmanın önceki web sitesinden alınmıştır.

Firma bilgileri, logo ve araç fotoğrafları Derici Rent A Car'a aittir. Bu repo açık kaynak lisansıyla paylaşılmamıştır.
