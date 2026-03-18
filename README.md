# CZ Tuning — Web Sitesi

Pickup ve oto aksesuar sitesi. Netlify + Netlify CMS ile çalışır.

---

## 📁 Klasör Yapısı

```
cztuning/
├── index.html              ← Ana sayfa
├── admin/
│   ├── index.html          ← Admin panel arayüzü
│   └── config.yml          ← CMS yapılandırması
├── content/
│   ├── homepage.json       ← Ana sayfa içeriği
│   ├── contact.json        ← İletişim bilgileri
│   ├── seo.json            ← SEO ve genel ayarlar
│   ├── products/           ← Her ürün ayrı .json dosyası
│   └── services/           ← Her hizmet ayrı .json dosyası
├── static/
│   ├── js/site.js          ← Site motoru
│   └── images/             ← Yüklenen görseller buraya gelir
├── build.js                ← Netlify build scripti
├── netlify.toml            ← Netlify yapılandırması
└── package.json
```

---

## 🚀 Netlify'a Yükleme (Adım Adım)

### 1. GitHub'a Yükle
```bash
git init
git add .
git commit -m "CZ Tuning ilk sürüm"
git remote add origin https://github.com/KULLANICI_ADIN/cztuning.git
git push -u origin main
```

### 2. Netlify'da Site Oluştur
1. [netlify.com](https://netlify.com) → "Add new site" → "Import an existing project"
2. GitHub reponuzu seçin
3. Build ayarları otomatik gelir (`netlify.toml` sayesinde)
4. **Deploy** butonuna basın

### 3. Netlify Identity Aktif Et
1. Netlify → Site → **Identity** sekmesi → "Enable Identity"
2. "Registration" → "Invite only" seçin
3. "Git Gateway" → Enable

### 4. Admin Kullanıcısı Ekle
1. Identity → "Invite users" → e-postanızı girin
2. Gelen e-postadan şifre oluşturun

### 5. Admin Paneli
Siteniz yayına girdikten sonra:
```
https://sizin-siteniz.netlify.app/admin
```
adresinden giriş yapın.

---

## ✏️ Admin Panelden Neler Yapılabilir?

| Bölüm | Ne Değiştirilebilir |
|-------|---------------------|
| 🏠 Ana Sayfa | Başlık, açıklama, hero görseli, özellik kutuları |
| 📦 Ürünler | Ürün ekle/sil/düzenle — ad, fiyat, görsel, kategori, uyumluluk |
| 🔧 Hizmetler | Hizmet ekle/sil/düzenle |
| 📞 İletişim | Telefon, WhatsApp, adres, çalışma saatleri, sosyal medya |
| ⚙️ SEO | Site başlığı, meta açıklama, marka listesi |

---

## 📦 Ürün Ekleme (Admin Panel)

1. `/admin` → "Ürünler" → "New Ürünler"
2. Alanları doldurun:
   - **Ürün Adı** *(zorunlu)*
   - **Fiyat** *(zorunlu)*
   - **Görsel** — "Choose an image" ile yükleyin
   - **Kategori** — listeden seçin
   - **Etiket** — YENİ / İNDİRİM / ÇOK SATAN
   - **Aktif mi?** — kapalıysa sitede görünmez
3. "Publish" butonuna basın
4. Netlify 1-2 dakikada sitenizi günceller

---

## 📞 WhatsApp Numarası Değiştirme

Admin Panel → ⚙️ Site Ayarları → İletişim Bilgileri →
- **Telefon**: `05380681983`
- **WhatsApp**: `905380681983` *(başında 90 olacak)*

---

## 🎨 Renk Teması

| Değişken | Renk | Kullanım |
|----------|------|---------|
| `--y` | `#F5C518` | Sarı vurgu, fiyatlar, butonlar |
| `--blk` | `#080808` | Arka plan |
| `--wh` | `#EDE9E0` | Yazılar |
| `--grn` | `#25D366` | WhatsApp yeşili |

`index.html` dosyasının başındaki `:root` bloğundan renkler değiştirilebilir.

---

## 🔧 Teknik Bilgi Gerektirir Mi?

**Hayır.** Admin panel sayesinde teknik bilgi olmadan:
- Ürün eklenebilir/silinebilir
- Fiyatlar güncellenebilir
- Görseller yüklenebilir
- İletişim bilgileri değiştirilebilir

Sadece Netlify hesabına ve GitHub'a giriş yeterli.
