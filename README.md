# COSMOS — Interactive Universe Explorer (v1.0 Solar System Explorer)

> **Dünya’nın ötesine geç. Bilinmeyeni keşfet.**  
> *Beyond Earth. Explore the Unknown.*

**COSMOS**, gerçek zamanlı üç boyutlu WebGL/GLSL görselleştirmeyi doğrulanmış astronomik ve gezegen bilimi verileriyle birleştiren sinematik, interaktif bir Güneş Sistemi ve uzay keşif web uygulamasıdır. Üyelik, API anahtarı veya ücretli harici servis gerektirmeden %100 tarayıcı üzerinde ve çevrimdışı varlıklarla çalışır.

---

## Öne Çıkan Özellikler (Versiyon 1.0)

- **Sinematik Açılış ve Çoklu Başlangıç Modları:** Atlanabilir açılış ekranı, kalıcı tercih kaydı, `Keşfe Başla`, `Güneş Sistemi Görünümü`, `Rehberli Uzay Turu` ve `Boyut Karşılaştırma` modları.
- **Gerçek Zamanlı 3B Güneş Sistemi (19 Gök Cismi + 2 Kuşak):**
  - **Yıldız:** Güneş (gerçek zamanlı 3B GLSL türbülanslı plazma, granülasyon, güneş lekeleri, Eddington kenar kararması ve korona shader modeli).
  - **8 Ana Gezegen:** Merkür, Venüs (retrograd dönüş), Dünya (kıtalar, okyanus yansıması, dinamik bulut katmanı, gece/gündüz terminatörü, gece şehir ışıkları ve Rayleigh atmosfer saçılması), Mars (Olympus Mons, Valles Marineris, kutup buzulları), Jüpiter (kuşaklar ve Büyük Kırmızı Leke), Satürn (C, B, Cassini Boşluğu, A, Encke Boşluğu, F halkaları + gerçek zamanlı GLSL gezegen-halka gölgesi), Uranüs (97,77° eksen eğikliği + halkalar), Neptün.
  - **8 Önemli Doğal Uydu:** Ay, Io, Europa, Ganymede, Callisto, Enceladus, Titan, Triton (retrograd yörünge).
  - **Cüce Gezegenler & Kuşaklar:** Ceres, Plüton + GPU `InstancedMesh` tabanlı Ana Asteroit Kuşağı (`2,2–3,2 AU`) ve Kuiper Kuşağı (`30–50 AU`).
- **J2000.0 Kepler Yörünge ve Zaman Motoru:**
  - NASA JPL Standish (MS 1800–2050) J2000.0 ekliptik yörünge elemanları ve Newton-Raphson Kepler denklemi çözücüsü ($|E - e\sin E - M| < 10^{-10}\text{ rad}$).
  - Kare hızından (FPS) bağımsız deterministik zaman adımı; `1x` ile `1.000.000x` arası hız kademeleri, ileri/geri zaman akışı, tarih seçici ve `Bugüne Dön` (Canlı UTC).
- **Üçlü Ölçek Sistemi (Görsel ve Fiziksel Katman Ayrımı):**
  - **Eğitim Ölçeği:** Görünürlük için monotonik sıkıştırılmış mesafeler; tüm mesafe, ışık süresi ve hız okumaları sıkıştırılmamış fiziksel efemeris katmanından (`km` / `AU`) alınır.
  - **Gerçek Ölçek (1:1):** Yarıçap ve yörünge mesafeleri birebir aynı fiziksel orandadır (`1 sahne birimi = 100.000 km`).
  - **Boyut Karşılaştırma & Kütleçekim Ağırlık Hesaplayıcısı:** Ortak fiziksel ölçekte yan yana 3B dizilim, karşılaştırma tablosu ve `F = m × g` diğer dünyalarda ağırlık aracı.
- **8 Sekmeli Kaynaklı Gezegen Bilgi Sistemi:** Genel Bakış, Fiziksel Özellikler, Atmosfer (bileşim grafikleri), Yörünge, Uydular, İç Yapı (etkileşimli eşmerkezli kesit diyagramı ve teorik/sismik model ayrımı), Uzay Görevleri ve İlginç Bilgiler.
- **Sinematik Mod, Fotoğraf Modu ve Ses Tasarımı:** FOV kontrolü, tek tıkla yüksek çözünürlüklü PNG kaydı, Web Audio API tabanlı prosedürel ortam müziği (uzay boşluğunda ses yayılmadığına dair bilimsel not ile).
- **Erişilebilirlik, Mobil Uyum ve WebGL Yedekleme:** Türkçe (varsayılan) ve İngilizce dil desteği, tam klavye kısayolları (`WASD`/Oklar, `Space`, `1–9`, `O`, `L`, `H`, `R`, `⌘K`), azaltılmış hareket (`prefers-reduced-motion`), yüksek kontrast modu, mobil alt çekmece düzeni ve WebGL olmadığında otomatik devreye giren **2B Eğitim Görünümü**.

---

## Mimari Yapı

```text
cosmos/
├── public/
│   ├── assets/textures/          # 29 adet dikişsiz küresel gezegen/uydu/halka dokusu (yerel, 0 hotlink)
│   └── data/assets-manifest.json # Çözünürlük, boyut, SHA-256 ve lisans manifestosu
├── scripts/
│   └── generate-textures.mjs     # Deterministik 3B küresel doku ve manifesto üreticisi
├── src/
│   ├── app/                      # Ana uygulama kabuğu (App.tsx)
│   ├── components/               # IntroScreen, TopNavBar, BottomControlDock, SettingsAndModals, 2D Fallback
│   ├── data/                     # Standartlaştırılmış fiziksel ve J2000 yörünge veri katmanı
│   ├── features/
│   │   ├── comparison/           # Ortak ölçekli 3B karşılaştırma ve F=m×g ağırlık laboratuvarı
│   │   └── explorer/             # Sol keşif çekmecesi, iki dilli arama ve 8 sekmeli bilgi paneli
│   ├── i18n/                     # Merkezi Türkçe ve İngilizce çeviri sözlükleri
│   ├── scene/
│   │   ├── camera/               # Çarpışma önleyici yörüngesel/takipçi kamera motoru (CameraRig)
│   │   ├── celestial-bodies/     # Gök cismi düğümleri, yörünge çizgileri, asteroit kuşakları, doku önbelleği
│   │   ├── effects/              # Tayfsal yıldız alanı ve Samanyolu galaktik düzlemi
│   │   ├── lighting/             # Heliosentrik aydınlatma
│   │   └── shaders/              # Özel GLSL: Güneş plazma/korona, Dünya gece/gündüz, atmosfer, Satürn halka gölgesi
│   ├── simulation/
│   │   ├── orbits/               # J2000 Kepler çözücüsü ve Vis-Viva hız hesapları
│   │   ├── scale/                # Eğitim, 1:1 Gerçek Ölçek ve Karşılaştırma koordinat dönüşümleri
│   │   └── time/                 # Jülyen Günü (JD) ve FPS-bağımsız simülasyon saati
│   ├── stores/                   # Zustand durum ve kalıcı yerel tercih yönetimi
│   ├── styles/                   # Tailwind ve cam efektli (glassmorphism) tasarım sistemi
│   └── utils/                    # Sayısal/birim biçimlendiriciler ve Web Audio sentezleyici
├── tests/                        # Vitest birim ve bileşen etkileşim testleri
├── README.md
└── SOURCES.md
```

---

## Kurulum ve Çalıştırma

### Gereksinimler
- **Node.js** `>= 20.x` ve **npm** `>= 10.x`

### Komutlar

```bash
# 1. Bağımlılıkları kilit dosyasına (package-lock.json) sadık kalarak temiz kurun
npm ci

# 2. (İsteğe bağlı) Yüksek çözünürlüklü gezegen dokularını ve manifestoyu yeniden üretin
npm run generate:textures

# 3. Geliştirme sunucusunu başlatın (varsayılan: http://localhost:5173)
npm run dev

# 4. TypeScript tip kontrolü, ESLint ve Vitest test paketini çalıştırın
npm run typecheck
npm run lint
npm run test

# 5. Üretim derlemesini oluşturun ve yerel olarak önizleyin
npm run build
npm run preview
```

---

## Statik Yayınlama (Deployment) ve Alt Dizin Yapılandırması

COSMOS v1.0 tamamen statik bir SPA olarak derlenir (`dist/` klasörü) ve Vercel, Netlify, Cloudflare Pages, GitHub Pages veya Nginx/Apache üzerinde herhangi bir sunucu tarafı çalışma zamanı gerektirmeden yayınlanabilir.

- **Kök dizinde yayınlama (`https://ornek.com/`):**
  ```bash
  npm run build
  ```
  `dist/` içeriğini doğrudan statik sunucuya yükleyin.

- **Alt dizinde yayınlama (ör. `https://ornek.com/cosmos/` veya GitHub Pages):**
  `.env` dosyasında veya derleme esnasında `VITE_BASE_PATH` değişkenini belirtin:
  ```bash
  VITE_BASE_PATH=/cosmos/ npm run build
  ```
  Hem uygulama varlıkları hem de `textureCache.ts` doku yükleyicisi `import.meta.env.BASE_URL` değerini otomatik olarak dikkate alır.

---

## Bilimsel Doğruluk ve Bilinen Sınırlamalar (v1.0)

1. **Yörünge Efemeris Modeli:** Gezegen konumları NASA JPL *Approximate Positions of the Planets* (Standish, J2000.0 ekliptik çerçeve, geçerlilik: MS 1800–2050) yaklaşık Kepler elemanlarıyla hesaplanır. Eğitim ve görselleştirme amacıyla yüksek tutarlılık sunar; ancak tam çok-cisim (n-body) pertürbasyonlu DE440/Horizons uzay aracı navigasyon efemerisi yerine geçmez.
2. **Doku ve Görsel Temsil Şeffaflığı:** Harici sunucu kırılmalarını (hotlink) önlemek ve %100 çevrimdışı çalışmayı garanti etmek amacıyla tüm küresel dokular (`public/assets/textures/`) NASA/USGS/Cassini/New Horizons fotometrik renk ve yüzey koordinatlarına (Olympus Mons, Valles Marineris, Büyük Kırmızı Leke, Tombaugh Regio, Cassini Boşluğu vb.) kalibre edilmiş 3B dikişsiz hibrit-bilimsel haritalar ve gerçek zamanlı GLSL shader'lar olarak yerel sunulur; her cismin bilgi panelinde görsel niteliği açıkça belirtilmiştir.
3. **Sürüm Kapsamı:** Bu teslimat yol haritasındaki **Versiyon 1.0 — Solar System Explorer** kapsamını eksiksiz ve çalışmayan/boş sayfa bırakmadan sunar. Derin uzay galaksi/kara delik ölçekleri (v2.0), yüzey arazi inişleri/bilgi yarışmaları (v3.0) ve COSMOS AI (v4.0) için modüler veri ve sahne altyapısı hazırdır.
