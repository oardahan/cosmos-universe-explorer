# Bilimsel Veri Kaynakları, Görsel Varlıklar ve Lisanslar (SOURCES.md)

Bu belge, **COSMOS — Interactive Universe Explorer (v1.0)** uygulamasında kullanılan astronomik sabitlerin, yörünge elemanlarının, fiziksel gezegen parametrelerinin ve görsel/işitsel varlıkların kaynaklarını ve lisans durumlarını belgeler.

---

## 1. Astronomik Sabitler ve Yörünge Efemeris Kaynakları

| Kapsam | Kaynak / Kurum | Referans / Doküman | Bağlantı |
| :--- | :--- | :--- | :--- |
| **Astronomik Birim (AU) ve Güneş Sabitleri** | Uluslararası Astronomi Birliği (IAU) | IAU 2012 Resolution B2 (`1 AU = 149,597,870.7 km`) & IAU 2015 Resolution B3 | https://www.iau.org/ |
| **Gezegen Yörünge Elemanları (J2000.0)** | NASA JPL Solar System Dynamics | *Approximate Positions of the Planets* (E. M. Standish, J2000.0 Ecliptic, MS 1800–2050) | https://ssd.jpl.nasa.gov/planets/approx_pos.html |
| **Gezegen Fiziksel ve Atmosferik Verileri** | NASA Goddard Space Flight Center (NSSDC) | *Planetary Fact Sheets* (Dr. David R. Williams, 2024 güncellemeleri) | https://nssdc.gsfc.nasa.gov/planetary/factsheet/ |
| **Doğal Uydu Yörünge ve Fiziksel Verileri** | NASA JPL Solar System Dynamics | *Planetary Satellite Mean Elements & Physical Parameters* | https://ssd.jpl.nasa.gov/sats/ |
| **Bilinen Uydu Sayıları (2024–2025)** | IAU Minor Planet Center & NASA JPL | Resmi onaylı doğal uydu katalog sayıları | https://ssd.jpl.nasa.gov/sats/discovery.html |
| **Cüce Gezegenler (Ceres, Plüton)** | NASA JPL Small-Body Database & New Horizons | `1 Ceres` ve `134340 Pluto` fiziksel/yörünge parametreleri | https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html |

---

## 2. Gezegen İç Yapı ve Güncel Bilimsel Literatür Referansları

- **Dünya İç Yapısı:** Dziewonski, A. M., & Anderson, D. L. (1981). *Preliminary reference Earth model (PREM)*. Physics of the Earth and Planetary Interiors.
- **Mars İç Yapısı (Sismik Doğrulama):** Stähler, S. C. et al. (2021). *Seismic detection of the Martian core* (NASA InSight SEIS). Science, 373(6553), 443–448.
- **Jüpiter Seyreltik Çekirdek Modeli:** Wahl, S. M. et al. (2017) & NASA Juno Gravity Science sonuçları (teorik/jeofizik model olarak işaretlenmiştir).
- **Satürn Halka Sismolojisi ve İç Modeli:** Mankovich, C. R., & Fuller, J. (2021). *A diffuse core in Saturn revealed by ring seismology*. Nature Astronomy (teorik model olarak işaretlenmiştir).
- **Uranüs ve Neptün Gerçek Renk Kalibrasyonu:** Irwin, P. G. J. et al. (2024). *Modelling the seasonal cycle of Uranus and Neptune* (Voyager 2 / HST / VLT yeniden kalibrasyonu). Monthly Notices of the Royal Astronomical Society, 527(4).
- **Enceladus Okyanus Fosfat Keşfi:** Postberg, F. et al. (2023). *Detection of phosphates originating from Enceladus’s ocean* (Cassini CDA). Nature, 618.

---

## 3. Görsel Varlıklar, Gerçek 2K Dokular, NASA Görev Fotoğrafları ve Lisanslar

Harici sunuculardan kırılabilecek hotlink bağımlılığı oluşturmamak ve %100 çevrimdışı çalışabilirliği garanti altına almak amacıyla tüm 2K dokular ve görev fotoğrafları `public/assets/` altında yerel olarak sunulmaktadır:

- **Varlık ve Fotoğraf Manifestoları:** Tüm dosyaların tam listesi, bayt boyutları, `SHA-256` özetleri ve kaynak URL/lisans bilgileri [`public/data/assets-manifest.json`](public/data/assets-manifest.json) ve [`public/data/nasa-photos.json`](public/data/nasa-photos.json) dosyalarında yer alır.
- **Gerçek 2K (`2048x1024`) Küresel Gezegen, Uydu ve Samanyolu Dokuları (`public/assets/textures/real/`):**
  - **Solar System Scope Planetary Textures (`CC BY 4.0` — Attribution):** NASA yüksek çözünürlüklü gözlem ve altimetri verilerinden derlenmiş 2K Güneş, Merkür, Venüs Atmosferi, Venüs Magellan Radar Yüzeyi, Dünya Gündüz/Gece/Bulut, Ay, Mars, Jüpiter, Satürn, Satürn Halka Alfa Profili, Uranüs, Neptün, Ceres ve ESO Samanyolu panoraması (https://www.solarsystemscope.com/textures/ — *Creative Commons Attribution 4.0 International*).
  - **NASA / USGS / Three.js ETOPO & MODIS Haritaları (`Public Domain / MIT`):** Dünya 2K normal dağ rölyefi (`earth_normal_2k.jpg`) ve 2K okyanus speküler yansıma maskesi (`earth_specular_2k.jpg`).
  - **Dış Gezegen Uyduları ve Plüton Hibrit Dokuları (`MIT / CC0`):** NASA *Galileo*, *Cassini*, *Voyager 2* ve *New Horizons* küresel fotometri/yüzey özelliklerine (Tombaugh Regio, Europa lineae, Io kükürt ovaları, Enceladus kaplan çizgileri) kalibre edilmiş dikişsiz 3B küresel haritalar (`scripts/generate-textures.mjs`).
- **Resmi NASA Uzay Aracı ve Teleskop Fotoğrafları Galerisi (`public/assets/photos/` — 30 Adet):**
  - Resmi **NASA Image and Video Library (`https://images.nasa.gov/`)** arşivinden indirilen kamu malı (*NASA Public Domain*) görev fotoğrafları: *Apollo 8* (Earthrise), *Apollo 11*, *Apollo 17* (The Blue Marble), *ISS*, *SDO*, *MESSENGER*, *Mariner 10*, *Magellan*, *Viking*, *Perseverance*, *Juno*, *Cassini–Huygens*, *Galileo*, *Voyager 2*, *Dawn* ve *New Horizons* (her fotoğrafın resmi NASA PIA/Arşiv kimliği arayüzde ve lightbox penceresinde gösterilir).

---

## 4. Ses Tasarımı Lisansı

- Uygulamadaki ortam müziği ve etkileşim sesleri harici telifli ses dosyaları kullanmaz; `src/utils/spaceAudio.ts` modülü tarafından tarayıcının yerleşik **Web Audio API** osilatör ve filtreleriyle gerçek zamanlı sentezlenir (**MIT Lisansı**).
- Ses varsayılan olarak kapalıdır ve ayarlar panelinde uzay boşluğunda mekanik ses dalgalarının yayılmadığına ilişkin bilimsel açıklama yer alır.
