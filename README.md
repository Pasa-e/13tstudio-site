# 13t Studio web sitesi

Sade, statik bir site: HTML + CSS + biraz JavaScript. Derleme veya kurulum gerekmez.

```
index.html     Sayfanın tüm içeriği (bölümler: About, Services, Projects, Contact)
css/style.css  Tüm tasarım. Renkler ve fontlar en üstteki :root bloğunda
js/main.js     Proje filtreleri, e-posta kopyalama, yıl
favicon.svg    Tarayıcı sekmesi ikonu
js/egg.js      Gizli oyun: logoya 13 kez tıkla ya da Konami kodu (↑↑↓↓←→←→BA)
```

## Doldurulması gerekenler

- **Steam linki** (`index.html`, `#game`): Steam sayfası açılınca "Coming soon on Steam" rozetinin yanına
  `<a class="btn btn-primary" href="https://store.steampowered.com/app/...">Wishlist on Steam</a>` ekle.
- **Oyun açıklaması**: `#game` içindeki kısa metni oyunun gerçek tanıtımıyla değiştir.
- **Kurucular** (`#founders`): unvanlar şimdilik "Co-founder". Fotoğraf koymak için `.founder-initials` yerine `<img>` kullanılabilir.
- **E-posta**: `hello@13tstudio.com` yazıyor. Domain'de bu adresi açmayı unutma ya da değiştir.
- **Sosyal linkler**: Instagram / LinkedIn / GitHub linkleri şu an genel ana sayfalara gidiyor.

## Yayına alma

Klasörü olduğu gibi herhangi bir statik hostinge yükleyebilirsin: Netlify, Vercel, Cloudflare Pages
veya GitHub Pages (hepsinin ücretsiz planı var). Ardından 13tstudio.com DNS kayıtlarını o servise yönlendir.
