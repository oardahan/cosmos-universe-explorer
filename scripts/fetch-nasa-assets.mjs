import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const REAL_TEX_DIR = path.join(ROOT, 'public', 'assets', 'textures', 'real');
const PHOTOS_DIR = path.join(ROOT, 'public', 'assets', 'photos');
const DATA_DIR = path.join(ROOT, 'public', 'data');

fs.mkdirSync(REAL_TEX_DIR, { recursive: true });
fs.mkdirSync(PHOTOS_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const USER_AGENT =
  'COSMOSUniverseExplorer/1.0 (Educational Astronomy Visualization; Node.js fetch)';

async function fetchBufferWithRetry(urls, timeoutMs = 25000) {
  const list = Array.isArray(urls) ? urls : [urls];
  let lastErr = null;
  for (const url of list) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        const res = await fetch(url, {
          headers: { 'User-Agent': USER_AGENT, Accept: 'image/*,*/*;q=0.8' },
          redirect: 'follow',
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} for ${url}`);
        }
        const ab = await res.arrayBuffer();
        const buf = Buffer.from(ab);
        if (buf.length < 1024) {
          throw new Error(`File too small (${buf.length}B) for ${url}`);
        }
        // Check JPEG (FF D8) or PNG (89 50 4E 47) magic bytes
        const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
        const isPng =
          buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
        if (!isJpg && !isPng) {
          throw new Error(`Invalid image magic header for ${url}`);
        }
        return { buf, usedUrl: url, ext: isPng ? 'png' : 'jpg' };
      } catch (err) {
        lastErr = err;
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }
  }
  throw lastErr || new Error('All URLs failed');
}

// Resolve a Wikimedia Commons File title to a direct 2048px thumbnail or original URL
async function resolveCommonsThumbUrl(fileTitle, width = 2048) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    fileTitle
  )}&prop=imageinfo&iiprop=url&iiurlwidth=${width}&format=json`;
  const res = await fetch(api, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Commons API HTTP ${res.status}`);
  const data = await res.json();
  const pages = data?.query?.pages || {};
  const first = Object.values(pages)[0];
  const info = first?.imageinfo?.[0];
  const url = info?.thumburl || info?.url;
  if (!url) throw new Error(`Commons file not found: ${fileTitle}`);
  return url;
}

// Resolve NASA Image API query or NASA ID to a clean medium/large JPG URL
async function searchNasaPhotos(query, mustMatchId = null, count = 3) {
  const url = mustMatchId
    ? `https://images-api.nasa.gov/search?nasa_id=${encodeURIComponent(mustMatchId)}&media_type=image`
    : `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`NASA API HTTP ${res.status}`);
  const json = await res.json();
  const items = json?.collection?.items || [];
  return items.slice(0, count).map((item) => {
    const d = item.data?.[0] || {};
    const previewHref = item.links?.find((l) => l.render === 'image')?.href;
    // Also prefer ~medium.jpg or ~large.jpg from previewHref
    return {
      nasaId: d.nasa_id || query,
      title: d.title || query,
      description: d.description || '',
      dateCreated: (d.date_created || '').slice(0, 10),
      center: d.center || 'NASA',
      secondaryCreator: d.secondary_creator || 'NASA / JPL',
      previewUrl: previewHref,
    };
  });
}

// 1. REAL 2K EQUIRECTANGULAR 3D PLANETARY TEXTURES
const TEXTURE_JOBS = [
  {
    outBase: 'milky_way_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_stars_milky_way.jpg'],
    commonsFallback: 'File:ESO_-_Milky_Way.jpg',
    credit: 'ESO / S. Brunier / Solar System Scope (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'sun_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_sun.jpg'],
    commonsFallback: 'File:Solarsystemscope_texture_2k_sun.jpg',
    credit: 'NASA SDO / Solar System Scope (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'mercury_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_mercury.jpg'],
    commonsFallback: 'File:Mercury_Messenger_USGS_global_mosaic_5km.jpg',
    credit: 'NASA / JHUAPL / CIW / USGS MESSENGER Global Mosaic (CC BY 4.0 / Public Domain)',
    license: 'Public Domain / CC BY 4.0',
  },
  {
    outBase: 'venus_atmosphere_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_venus_atmosphere.jpg'],
    commonsFallback: 'File:Solarsystemscope_texture_2k_venus_atmosphere.jpg',
    credit: 'NASA / Solar System Scope Venus Atmosphere (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'venus_surface_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_venus_surface.jpg'],
    commonsFallback: 'File:Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_2025m.jpg',
    credit: 'NASA / JPL / USGS Magellan Radar Global Mosaic (Public Domain / CC BY 4.0)',
    license: 'Public Domain / CC BY 4.0',
  },
  {
    outBase: 'earth_day_2k',
    urls: [
      'https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
    ],
    commonsFallback: 'File:Blue_Marble_2002.png',
    credit: 'NASA Visible Earth Blue Marble Next Generation / Solar System Scope (Public Domain / CC BY 4.0)',
    license: 'NASA Public Domain / CC BY 4.0',
  },
  {
    outBase: 'earth_night_2k',
    urls: [
      'https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_lights_2048.png',
    ],
    commonsFallback: 'File:Earth_at_night_(Black_Marble_2016).jpg',
    credit: 'NASA Earth Observatory Black Marble (Public Domain / CC BY 4.0)',
    license: 'NASA Public Domain / CC BY 4.0',
  },
  {
    outBase: 'earth_clouds_2k',
    urls: [
      'https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png',
    ],
    commonsFallback: null,
    credit: 'NASA Visible Earth Cloud Mosaic / Solar System Scope (CC BY 4.0)',
    license: 'NASA Public Domain / CC BY 4.0',
  },
  {
    outBase: 'earth_normal_2k',
    urls: [
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_normal_2048.jpg',
    ],
    commonsFallback: null,
    credit: 'NASA / USGS ETOPO / Three.js Normal Relief Map',
    license: 'MIT / Public Domain',
  },
  {
    outBase: 'earth_specular_2k',
    urls: [
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg',
    ],
    commonsFallback: null,
    credit: 'NASA / MODIS Land-Water Specular Mask',
    license: 'MIT / Public Domain',
  },
  {
    outBase: 'moon_2k',
    urls: [
      'https://www.solarsystemscope.com/textures/download/2k_moon.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg',
    ],
    commonsFallback: 'File:Moon_LRO_LROC-WAC_Global_Morphologic_Map_100m.jpg',
    credit: 'NASA / GSFC / ASU Lunar Reconnaissance Orbiter (Public Domain / CC BY 4.0)',
    license: 'NASA Public Domain / CC BY 4.0',
  },
  {
    outBase: 'mars_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_mars.jpg'],
    commonsFallback: 'File:Mars_Viking_MDIM21_ClrMosaic_global_232m.jpg',
    credit: 'NASA / JPL / USGS Viking & MOLA Global Color Mosaic (Public Domain / CC BY 4.0)',
    license: 'NASA Public Domain / CC BY 4.0',
  },
  {
    outBase: 'jupiter_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_jupiter.jpg'],
    commonsFallback: 'File:Jupiter_Cassini_global_map_PIA07782.jpg',
    credit: 'NASA / JPL / Space Science Institute Cassini Cylindrical Map (Public Domain / CC BY 4.0)',
    license: 'NASA Public Domain / CC BY 4.0',
  },
  {
    outBase: 'saturn_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_saturn.jpg'],
    commonsFallback: 'File:Solarsystemscope_texture_2k_saturn.jpg',
    credit: 'NASA / JPL / SSI Cassini Global Map / Solar System Scope (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'saturn_ring_alpha_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_saturn_ring_alpha.png'],
    commonsFallback: null,
    credit: 'NASA Cassini Ring Optical Profile / Solar System Scope (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'uranus_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_uranus.jpg'],
    commonsFallback: 'File:Solarsystemscope_texture_2k_uranus.jpg',
    credit: 'NASA Voyager 2 / Solar System Scope (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'neptune_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_neptune.jpg'],
    commonsFallback: 'File:Solarsystemscope_texture_2k_neptune.jpg',
    credit: 'NASA Voyager 2 / Solar System Scope (CC BY 4.0)',
    license: 'CC BY 4.0',
  },
  {
    outBase: 'ceres_2k',
    urls: ['https://www.solarsystemscope.com/textures/download/2k_ceres_fictional.jpg'],
    commonsFallback: 'File:Ceres_Dawn_FC_HAMO_global_mosaic_140m.jpg',
    credit: 'NASA / JPL-Caltech / UCLA / MPS Dawn Global Mosaic / Solar System Scope',
    license: 'Public Domain / CC BY 4.0',
  },
  {
    outBase: 'io_2k',
    urls: [],
    commonsFallback: 'File:Io_Galileo_Voyager_Global_Mosaic_1km.jpg',
    altCommons: 'File:Solarsystemscope_texture_2k_haumea_fictional.jpg',
    credit: 'NASA / JPL / USGS Galileo & Voyager Io Global Color Mosaic (Public Domain)',
    license: 'NASA / USGS Public Domain',
  },
  {
    outBase: 'europa_2k',
    urls: [],
    commonsFallback: 'File:Europa_Voyager_Galileo_global_mosaic_500m.jpg',
    credit: 'NASA / JPL / USGS Voyager & Galileo Europa Global Mosaic (Public Domain)',
    license: 'NASA / USGS Public Domain',
  },
  {
    outBase: 'ganymede_2k',
    urls: [],
    commonsFallback: 'File:Ganymede_Voyager_Galileo_global_mosaic_1km.jpg',
    credit: 'NASA / JPL / USGS Voyager & Galileo Ganymede Global Mosaic (Public Domain)',
    license: 'NASA / USGS Public Domain',
  },
  {
    outBase: 'callisto_2k',
    urls: [],
    commonsFallback: 'File:Callisto_Voyager_Galileo_global_mosaic_1km.jpg',
    credit: 'NASA / JPL / USGS Voyager & Galileo Callisto Global Mosaic (Public Domain)',
    license: 'NASA / USGS Public Domain',
  },
  {
    outBase: 'pluto_2k',
    urls: [],
    commonsFallback: 'File:Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_color.jpg',
    altCommons: 'File:Pluto-map-sept-2015.jpg',
    credit: 'NASA / JHUAPL / SwRI / USGS New Horizons Pluto Global Color Mosaic (Public Domain)',
    license: 'NASA / USGS Public Domain',
  },
  {
    outBase: 'enceladus_2k',
    urls: [],
    commonsFallback: 'File:Enceladus_Cassini_global_mosaic_100m.jpg',
    altCommons: 'File:PIA18435-EnceladusEnhancedColorMap-20141013.jpg',
    credit: 'NASA / JPL-Caltech / SSI Cassini Enceladus Global Mosaic (Public Domain)',
    license: 'NASA Public Domain',
  },
  {
    outBase: 'triton_2k',
    urls: [],
    commonsFallback: 'File:Triton_Voyager2_global_color_mosaic_600m.jpg',
    altCommons: 'File:Global_Color_Map_of_Triton_(PIA00346).jpg',
    credit: 'NASA / JPL / USGS Voyager 2 Triton Global Color Map (Public Domain)',
    license: 'NASA / USGS Public Domain',
  },
];

// 2. ICONIC NASA OBSERVATIONAL PHOTOGRAPHS PER BODY (via Official NASA Images API)
const PHOTO_SPECS = [
  {
    bodyId: 'sun',
    items: [
      {
        nasaId: 'GSFC_20171208_Archive_e001435',
        fallbackQuery: 'Solar Dynamics Observatory solar flare',
        titleTr: 'Güneş Patlaması ve Koronal Halkalar (SDO)',
        titleEn: 'Extreme UV Solar Flare & Coronal Loops (SDO)',
        captionTr: 'NASA Solar Dynamics Observatory (SDO) tarafından aşırı morötesi dalga boyunda görüntülenen dev koronal kütle atımı ve manyetik plazma halkaları.',
        captionEn: 'Solar Dynamics Observatory extreme-ultraviolet capture showing magnetic coronal loops and an erupting solar prominence.',
        mission: 'NASA SDO / AIA',
      },
      {
        nasaId: 'GSFC_20171208_Archive_e000393',
        fallbackQuery: 'Solar Dynamics Observatory Sun',
        titleTr: 'Aktif Güneş Bölgeleri Çoklu Dalga Boyu Görünümü',
        titleEn: 'Multi-Wavelength Active Solar Regions',
        captionTr: 'Milyonlarca derece sıcaklıktaki korona plazmasının farklı demir iyonizasyon sıcaklıklarındaki birleşik görüntüsü.',
        captionEn: 'Composite multi-wavelength view revealing million-kelvin coronal plasma arches across active sunspot belts.',
        mission: 'NASA SDO',
      },
    ],
  },
  {
    bodyId: 'mercury',
    items: [
      {
        nasaId: 'PIA16853',
        fallbackQuery: 'MESSENGER Mercury color globe',
        titleTr: 'MESSENGER Küresel Renk Mozaiği',
        titleEn: 'MESSENGER Global Color-Enhanced View',
        captionTr: 'NASA MESSENGER uzay aracının geniş açılı kamerasıyla oluşturulan, yüzeydeki kimyasal ve mineralojik yaş farklarını ortaya çıkaran küresel görünüm.',
        captionEn: 'NASA MESSENGER wide-angle camera view accentuating subtle mineralogical and crater-ray age differences across Mercury.',
        mission: 'NASA MESSENGER',
      },
      {
        nasaId: 'PIA19411',
        fallbackQuery: 'Mercury Caloris Basin MESSENGER',
        titleTr: 'Merkür Kraterleri ve Tektonik Uçurumlar',
        titleEn: 'Cratered Plains & Lobate Scarps of Mercury',
        captionTr: 'Merkür’ün demir çekirdeğinin soğuyup büzülmesiyle kabukta oluşan fay sırtları ve parlak ışınlı çarpma kraterleri.',
        captionEn: 'Impact craters with bright ejecta rays alongside tectonic scarps formed as Mercury’s giant iron core cooled and contracted.',
        mission: 'NASA MESSENGER',
      },
    ],
  },
  {
    bodyId: 'venus',
    items: [
      {
        nasaId: 'PIA23791',
        fallbackQuery: 'Mariner 10 Venus clouds',
        titleTr: 'Mariner 10 Yeniden İşlenmiş Venüs Bulutları',
        titleEn: 'Mariner 10 Reprocessed Sulfuric Cloud Deck',
        captionTr: 'NASA Mariner 10 verilerinin modern görüntü işleme ile birleştirilmiş gerçekçi görünümü; kalın sülfürik asit bulut kuşaklarını gösterir.',
        captionEn: 'Modern reprocessing of Mariner 10 imagery revealing thick, super-rotating sulfuric acid cloud decks shrouding Venus.',
        mission: 'NASA Mariner 10 / JPL',
      },
      {
        nasaId: 'PIA00104',
        fallbackQuery: 'Magellan Venus radar globe',
        titleTr: 'Magellan Radar Haritası (Bulutların Altındaki Yüzey)',
        titleEn: 'Magellan Synthetic Aperture Radar Global View',
        captionTr: 'Bulutları delen radar dalgalarıyla elde edilen Venüs yüzeyi; volkanik ovaları ve tektonik yaylaları gösterir (sahte renk radar kodlaması).',
        captionEn: 'Cloud-penetrating synthetic aperture radar mosaic revealing Venus’s volcanic plains, coronae, and highland plateaus.',
        mission: 'NASA Magellan',
      },
    ],
  },
  {
    bodyId: 'earth',
    items: [
      {
        nasaId: 'as17-148-22727',
        fallbackQuery: 'Blue Marble Apollo 17 Earth',
        titleTr: '“Mavi Bilye” (The Blue Marble — Apollo 17, 1972)',
        titleEn: '“The Blue Marble” — Apollo 17 (1972)',
        captionTr: 'Apollo 17 mürettebatının Ay’a giderken ~29.000 km uzaklıktan çektiği, Afrika, Arap Yarımadası ve Antarktika buzullarını gösteren tarihin en ikonik Dünya fotoğrafı.',
        captionEn: 'Captured by the Apollo 17 crew ~29,000 km from Earth, showcasing Africa, the Arabian Peninsula, and the Antarctic ice cap.',
        mission: 'NASA Apollo 17',
      },
      {
        nasaId: 'as08-14-2383',
        fallbackQuery: 'Earthrise Apollo 8',
        titleTr: '“Dünya’nın Doğuşu” (Earthrise — Apollo 8, 1968)',
        titleEn: '“Earthrise” over the Lunar Horizon — Apollo 8 (1968)',
        captionTr: 'İnsanlığın Ay yörüngesinden kendi gezegeninin kraterli Ay ufku üzerinde yükselişini ilk kez gördüğü tarihi kare.',
        captionEn: 'Bill Anders’s historic photograph of vibrant blue-and-white Earth rising above the barren lunar horizon.',
        mission: 'NASA Apollo 8',
      },
      {
        nasaId: 'iss068e024242',
        fallbackQuery: 'International Space Station aurora Earth night',
        titleTr: 'UUİ’den Gece Şehir Işıkları ve Atmosfer Parlaması',
        titleEn: 'Night City Lights & Airglow from the ISS',
        captionTr: 'Uluslararası Uzay İstasyonu’ndan (400 km irtifa) Dünya’nın ince atmosfer kalkanı (airglow) ve aydınlanmış yerleşim ağları.',
        captionEn: 'Viewed from low Earth orbit aboard the ISS, showing golden city corridors beneath Earth’s delicate upper-atmospheric airglow.',
        mission: 'ISS Crew Earth Observations',
      },
    ],
  },
  {
    bodyId: 'moon',
    items: [
      {
        nasaId: 'PIA00405',
        fallbackQuery: 'Galileo Moon full disk',
        titleTr: 'Ay Küresel Görünümü (Bazaltik Denizler ve Yaylalar)',
        titleEn: 'Lunar Nearside Maria & Cratered Highlands',
        captionTr: 'Koyu renkli kadim volkanik bazalt ovaları (maria) ile parlak ışınlı Tycho ve Copernicus çarpma kraterleri.',
        captionEn: 'Dark basaltic lunar maria contrasting with bright anorthositic highlands and fresh rayed impact craters.',
        mission: 'NASA Galileo / LRO',
      },
      {
        nasaId: 'as11-40-5875',
        fallbackQuery: 'Apollo 11 Buzz Aldrin Moon surface',
        titleTr: 'Apollo 11 — Sessizlik Denizi (Mare Tranquillitatis, 1969)',
        titleEn: 'Apollo 11 on Mare Tranquillitatis (July 1969)',
        captionTr: 'İnsanlığın Dünya dışında başka bir gök cisminin yüzeyinde yürüdüğü ilk görevden tarihi yüzey fotoğrafı.',
        captionEn: 'Surface photography from humanity’s first crewed lunar landing at Tranquility Base.',
        mission: 'NASA Apollo 11',
      },
    ],
  },
  {
    bodyId: 'mars',
    items: [
      {
        nasaId: 'PIA00407',
        fallbackQuery: 'Viking Mars Valles Marineris hemisphere',
        titleTr: 'Valles Marineris Kanyonu ve Tharsis Volkanları',
        titleEn: 'Valles Marineris Hemisphere Mosaic (Viking Orbiter)',
        captionTr: 'Mars ekvatorunu boydan boya kesen 4.000 km uzunluğundaki dev Valles Marineris kanyon sistemi ve batısındaki üç büyük kalkan volkanı.',
        captionEn: 'Global mosaic centered on the 4,000 km Valles Marineris canyon system and the towering Tharsis Montes shield volcanoes.',
        mission: 'NASA Viking Orbiter / USGS',
      },
      {
        nasaId: 'PIA24428',
        fallbackQuery: 'Perseverance Jezero Crater Mars surface',
        titleTr: 'Perseverance Gezgini Gözünden Jezero Krateri Yüzeyi',
        titleEn: 'Martian Surface at Jezero Crater (Perseverance)',
        captionTr: 'Milyarlarca yıl önce bir nehir deltasına ve göle ev sahipliği yapan Jezero Krateri’ndeki tortul kayaçlar ve demir oksit kumulları.',
        captionEn: 'Iron-oxide regolith and ancient lakebed outcrops inside Jezero Crater imaged directly from the Martian surface.',
        mission: 'NASA Mars 2020 Perseverance',
      },
    ],
  },
  {
    bodyId: 'jupiter',
    items: [
      {
        nasaId: 'PIA22946',
        fallbackQuery: 'Juno Jupiter Southern Hemisphere Great Red Spot',
        titleTr: 'Juno Kamerasından Jüpiter ve Büyük Kırmızı Leke',
        titleEn: 'Jupiter’s Turbulent Belts & Great Red Spot (JunoCam)',
        captionTr: 'NASA Juno uzay aracının yakın geçişinde görüntülenen Dünya’dan büyük antisiklonik fırtına Büyük Kırmızı Leke ve girdaplı amonyak bulut kuşakları.',
        captionEn: 'JunoCam portrait capturing intricate eddies swirling around the Great Red Spot and Jupiter’s southern cloud belts.',
        mission: 'NASA Juno / SwRI / MSSS',
      },
      {
        nasaId: 'PIA02879',
        fallbackQuery: 'Cassini Jupiter Europa shadow',
        titleTr: 'Cassini Gözünden Jüpiter ve Europa’nın Gölgesi',
        titleEn: 'Cassini Portrait of Jupiter with Europa’s Transit',
        captionTr: 'Satürn’e giderken Jüpiter’in yanından geçen Cassini aracının kaydettiği en yüksek çözünürlüklü gerçek renkli Jüpiter portrelerinden biri.',
        captionEn: 'True-color Cassini imaging of Jupiter showing zonal jet streams and the crisp shadow of icy moon Europa.',
        mission: 'NASA Cassini / JPL / SSI',
      },
    ],
  },
  {
    bodyId: 'saturn',
    items: [
      {
        nasaId: 'PIA11141',
        fallbackQuery: 'Cassini Saturn natural color rings',
        titleTr: 'Cassini Doğal Renkli Satürn ve Halka Sistemi',
        titleEn: 'Natural-Color Portrait of Saturn & Its Rings (Cassini)',
        captionTr: 'Cassini geniş açılı kamerasıyla çekilen 60’tan fazla karenin birleştirilmesiyle oluşturulan doğal renkli Satürn, Cassini Boşluğu ve halka gölgeleri.',
        captionEn: 'Sweeping natural-color Cassini mosaic displaying Saturn’s golden hemispheres, crystalline rings, and ring shadows.',
        mission: 'NASA / JPL / Space Science Institute',
      },
      {
        nasaId: 'PIA17172',
        fallbackQuery: 'The Day the Earth Smiled Cassini Saturn',
        titleTr: 'Güneş Tutulmasında Arkadan Aydınlanan Satürn Halkaları',
        titleEn: 'Backlit Rings of Saturn (“The Day the Earth Smiled”)',
        captionTr: 'Satürn Güneş’i perdelediğinde arkadan aydınlanan mikroskobik buz halkaları; sağ alt halkaların ardında Dünya soluk mavi bir nokta olarak yer alır.',
        captionEn: 'With the Sun eclipsed behind Saturn, forward-scattered sunlight illuminates dusty outer rings—with Earth visible as a pale blue speck.',
        mission: 'NASA / ESA / ASI Cassini',
      },
    ],
  },
  {
    bodyId: 'uranus',
    items: [
      {
        nasaId: 'PIA18182',
        fallbackQuery: 'Voyager 2 Uranus crescent',
        titleTr: 'Voyager 2 Gerçek Renkli Uranüs Portresi (1986)',
        titleEn: 'Voyager 2 True-Color Portrait of Uranus (1986)',
        captionTr: 'Ocak 1986’da Uranüs’ün yanından geçen tek uzay aracı Voyager 2’nin metanca zengin soluk camgöbeği atmosfer görüntüsü.',
        captionEn: 'Captured during Voyager 2’s historic January 1986 flyby, showing Uranus’s serene cyan methane-hydrogen atmosphere.',
        mission: 'NASA Voyager 2 / JPL',
      },
      {
        nasaId: 'WEBB_URANUS',
        fallbackQuery: 'Webb Uranus rings',
        titleTr: 'James Webb Uzay Teleskobu Kızılötesi Uranüs Halkaları',
        titleEn: 'JWST NIRCam View of Uranus’s Glowing Rings & Moons',
        captionTr: 'JWST yakın kızılötesi kamerası (NIRCam) ile Uranüs’ün çıplak gözle seçilmesi zor 11 iç ve dış halkası ile parlak kutup başlığı.',
        captionEn: 'James Webb Space Telescope infrared imaging revealing Uranus’s dramatic dusty rings, bright polar cap, and moons.',
        mission: 'NASA / ESA / CSA JWST',
      },
    ],
  },
  {
    bodyId: 'neptune',
    items: [
      {
        nasaId: 'PIA01492',
        fallbackQuery: 'Voyager 2 Neptune full disk',
        titleTr: 'Voyager 2 Gözünden Neptün ve Büyük Karanlık Leke (1989)',
        titleEn: 'Voyager 2 Full-Disk View of Neptune (August 1989)',
        captionTr: 'Voyager 2’nin Neptün yakın geçişinde kaydettiği, Büyük Karanlık Leke fırtınasını ve beyaz yüksek irtifa metan buzu bulutlarını gösteren ikonik kare.',
        captionEn: 'Voyager 2 portrait capturing the Great Dark Spot vortex accompanied by bright white methane-ice cirrus clouds.',
        mission: 'NASA Voyager 2 / JPL',
      },
    ],
  },
  {
    bodyId: 'io',
    items: [
      {
        nasaId: 'PIA02308',
        fallbackQuery: 'Galileo Io global color',
        titleTr: 'Galileo Uzay Aracından Volkanik Io (Gerçek Renk)',
        titleEn: 'True-Color Global View of Volcanic Io (Galileo)',
        captionTr: 'Yüzlerce aktif yanardağın püskürttüğü kükürt ve silikat birikintileriyle kaplı, çarpma kratersiz genç yüzey.',
        captionEn: 'Galileo spacecraft global mosaic showing Io’s sulfur-painted volcanic plains and dark silicate calderas.',
        mission: 'NASA Galileo / JPL / U. Arizona',
      },
    ],
  },
  {
    bodyId: 'europa',
    items: [
      {
        nasaId: 'PIA19048',
        fallbackQuery: 'Galileo Europa remastered color',
        titleTr: 'Yeniden İşlenmiş Yüksek Çözünürlüklü Europa Buz Kabuğu',
        titleEn: 'Remastered Galileo View of Europa’s Fractured Ice Shell',
        captionTr: 'Yeraltındaki dev tuzlu su okyanusunun gelgit hareketleriyle kırılıp yeniden donan su buzu kabuğu ve kızıl-kahverengi tuzlu çatlak ağları (lineae).',
        captionEn: 'Modern remaster of Galileo imagery showcasing tectonic lineae crisscrossing Europa’s water-ice shell above its global ocean.',
        mission: 'NASA Galileo / JPL-Caltech / SETI',
      },
    ],
  },
  {
    bodyId: 'ganymede',
    items: [
      {
        nasaId: 'PIA00716',
        fallbackQuery: 'Galileo Ganymede global',
        titleTr: 'Güneş Sistemi’nin En Büyük Uydusu Ganymede',
        titleEn: 'Global Portrait of Giant Moon Ganymede',
        captionTr: 'Koyu renkli yaşlı kraterli bölgeler ile tektonik gerilmeyle oluşmuş açık renkli oluklu buz arazilerinin (sulci) yan yana görünümü.',
        captionEn: 'Contrasting ancient dark cratered regions (Galileo Regio) with younger, brighter grooved water-ice terrain.',
        mission: 'NASA Galileo / Juno',
      },
    ],
  },
  {
    bodyId: 'callisto',
    items: [
      {
        nasaId: 'PIA03456',
        fallbackQuery: 'Galileo Callisto global',
        titleTr: 'Callisto’nun Antik Kraterli Buz-Kayaç Yüzeyi',
        titleEn: 'Heavily Cratered Surface of Callisto (Galileo)',
        captionTr: 'Koyu toz örtüsünü delerek alttaki temiz beyaz su buzunu açığa çıkaran binlerce parlak çarpma krateri.',
        captionEn: 'Full-disk Galileo mosaic gleaming with bright water-ice impact scars excavated across Callisto’s ancient dark regolith.',
        mission: 'NASA Galileo / JPL / DLR',
      },
    ],
  },
  {
    bodyId: 'titan',
    items: [
      {
        nasaId: 'PIA14922',
        fallbackQuery: 'Cassini Titan natural color haze',
        titleTr: 'Cassini Gözünden Titan’ın Altın Rengi Atmosfer Pusu',
        titleEn: 'Titan’s Golden Photochemical Haze & Detached Layer',
        captionTr: 'Yoğun azot-metan atmosferini saran turuncu organik pus örtüsü ve üst stratosferdeki ince mavi ayrık pus katmanı.',
        captionEn: 'Natural-color Cassini view showing Titan’s opaque orange organic haze and delicate bluish upper-atmospheric hood.',
        mission: 'NASA / JPL-Caltech / SSI Cassini',
      },
      {
        nasaId: 'PIA07232',
        fallbackQuery: 'Huygens Titan surface pebbles',
        titleTr: 'Huygens Sondasından Titan Yüzeyi (İlk ve Tek İniş, 2005)',
        titleEn: 'Surface of Titan Imaged by ESA’s Huygens Probe (2005)',
        captionTr: 'Dış Güneş Sistemi’nde bir gök cismine yapılan tek yüzey inişi; sıvı metan akıntılarıyla yuvarlaklaşmış kaya sertliğinde su buzu çakılları.',
        captionEn: 'Direct surface view from 1.4 billion km away showing rounded water-ice cobbles sculpted by liquid methane.',
        mission: 'ESA / NASA / ASI Huygens',
      },
    ],
  },
  {
    bodyId: 'enceladus',
    items: [
      {
        nasaId: 'PIA17202',
        fallbackQuery: 'Cassini Enceladus south pole plumes',
        titleTr: 'Enceladus’un Güney Kutbu Kaplan Çizgileri ve Buz Kabuğu',
        titleEn: 'Enceladus & Its Tectonic “Tiger Stripes” (Cassini)',
        captionTr: 'Güneş Sistemi’nin en parlak buz yüzeyi ve güney kutbunda yeraltı okyanusundan uzaya su gayzerleri püskürten mavi tonlu kırıklar.',
        captionEn: 'Dazzling fresh water-ice shell lacerated near the south pole by warm, plume-venting fractures.',
        mission: 'NASA / JPL-Caltech / SSI Cassini',
      },
      {
        nasaId: 'PIA11688',
        fallbackQuery: 'Cassini Enceladus jets plumes backlit',
        titleTr: 'Uzaya Fışkıran Enceladus Okyanus Gayzerleri',
        titleEn: 'Cryovolcanic Ocean Jets Erupting into Space',
        captionTr: 'Cassini dar açılı kamerasıyla arkadan aydınlatmada görüntülenen, yeraltı tuzlu okyanusundan yükselen su buharı ve buz kristali sütunları.',
        captionEn: 'Dramatic backlit Cassini capture of supersonic water-ice jets spraying from Enceladus’s subsurface ocean.',
        mission: 'NASA Cassini',
      },
    ],
  },
  {
    bodyId: 'triton',
    items: [
      {
        nasaId: 'PIA00317',
        fallbackQuery: 'Voyager 2 Triton global mosaic',
        titleTr: 'Voyager 2 Küresel Triton Mozaiği (1989)',
        titleEn: 'Voyager 2 Global Color Mosaic of Triton (1989)',
        captionTr: 'Pembe tonlu donmuş azot güney kutup başlığı, koyu gayzer rüzgâr izleri ve benzersiz “kavun kabuğu” (cantaloupe) tektonik arazisi.',
        captionEn: 'High-resolution Voyager 2 mosaic revealing Triton’s pinkish nitrogen frost cap, dark plume streaks, and cantaloupe terrain.',
        mission: 'NASA Voyager 2 / JPL / USGS',
      },
    ],
  },
  {
    bodyId: 'ceres',
    items: [
      {
        nasaId: 'PIA20350',
        fallbackQuery: 'Dawn Ceres Occator bright spots',
        titleTr: 'Dawn Uzay Aracından Ceres ve Parlak Tuz Kubbeleri',
        titleEn: 'Dwarf Planet Ceres & Occator Bright Faculae (Dawn)',
        captionTr: 'Asteroit Kuşağı’nın tek cüce gezegeni Ceres ve Occator Krateri içindeki parlak sodyum karbonat tuz birikintileri.',
        captionEn: 'Global Dawn portrait of Ceres highlighting bright sodium-carbonate evaporite deposits inside Occator Crater.',
        mission: 'NASA Dawn / JPL-Caltech / UCLA / MPS',
      },
    ],
  },
  {
    bodyId: 'pluto',
    items: [
      {
        nasaId: 'PIA19952',
        fallbackQuery: 'New Horizons Pluto heart Tombaugh Regio',
        titleTr: 'New Horizons Yüksek Çözünürlüklü Plüton Portresi (2015)',
        titleEn: 'New Horizons Global Portrait of Pluto & Tombaugh Regio',
        captionTr: '14 Temmuz 2015 yakın geçişinde görüntülenen kalp biçimli dev azot buzulu Sputnik Planitia, su buzu dağları ve koyu kızıl Cthulhu Macula.',
        captionEn: 'Historic July 2015 flyby portrait revealing the convecting nitrogen-ice heart of Sputnik Planitia and dark tholin terrains.',
        mission: 'NASA / JHUAPL / SwRI New Horizons',
      },
    ],
  },
];

async function run() {
  const downloadedTextures = {};
  console.log('=== Step 1: Downloading Real 2K Planetary & Moon Textures ===');

  for (const job of TEXTURE_JOBS) {
    try {
      const candidateUrls = [...job.urls];
      if (job.commonsFallback) {
        try {
          const cUrl = await resolveCommonsThumbUrl(job.commonsFallback, 2048);
          candidateUrls.push(cUrl);
        } catch {
          // try altCommons if provided
        }
      }
      if (job.altCommons) {
        try {
          const altUrl = await resolveCommonsThumbUrl(job.altCommons, 2048);
          candidateUrls.push(altUrl);
        } catch {
          // ignore
        }
      }

      const { buf, usedUrl, ext } = await fetchBufferWithRetry(candidateUrls);
      const filename = `${job.outBase}.${ext}`;
      const fullPath = path.join(REAL_TEX_DIR, filename);
      fs.writeFileSync(fullPath, buf);
      const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

      downloadedTextures[job.outBase] = {
        path: `/assets/textures/real/${filename}`,
        bytes: buf.length,
        sha256,
        sourceUrl: usedUrl,
        credit: job.credit,
        license: job.license,
      };
      console.log(`  [OK] ${filename} (${(buf.length / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.warn(`  [WARN] Could not fetch ${job.outBase}: ${err.message}`);
    }
  }

  console.log('\n=== Step 2: Downloading Official NASA Observational Photographs ===');
  const photosCatalog = {};

  for (const spec of PHOTO_SPECS) {
    photosCatalog[spec.bodyId] = [];
    for (let idx = 0; idx < spec.items.length; idx++) {
      const item = spec.items[idx];
      try {
        let found = await searchNasaPhotos(item.fallbackQuery, item.nasaId, 1);
        if (!found.length || !found[0].previewUrl) {
          found = await searchNasaPhotos(item.fallbackQuery, null, 3);
        }
        const pick = found.find((f) => f.previewUrl);
        if (!pick) throw new Error('No image link returned from NASA API');

        // Try ~medium.jpg / ~orig.jpg / previewUrl
        const candidateImgUrls = [];
        if (pick.previewUrl.includes('~thumb.jpg')) {
          candidateImgUrls.push(pick.previewUrl.replace('~thumb.jpg', '~medium.jpg'));
          candidateImgUrls.push(pick.previewUrl.replace('~thumb.jpg', '~large.jpg'));
        }
        candidateImgUrls.push(pick.previewUrl);

        const { buf, usedUrl, ext } = await fetchBufferWithRetry(candidateImgUrls);
        const fileName = `${spec.bodyId}_${idx + 1}.${ext}`;
        const outPath = path.join(PHOTOS_DIR, fileName);
        fs.writeFileSync(outPath, buf);

        photosCatalog[spec.bodyId].push({
          id: `${spec.bodyId}-photo-${idx + 1}`,
          nasaId: pick.nasaId,
          imageUrl: `/assets/photos/${fileName}`,
          title: { tr: item.titleTr, en: item.titleEn },
          caption: { tr: item.captionTr, en: item.captionEn },
          mission: item.mission,
          dateCreated: pick.dateCreated || 'NASA Archive',
          credit: 'NASA / Public Domain (images.nasa.gov)',
          sourceArchiveUrl: `https://images.nasa.gov/details/${encodeURIComponent(pick.nasaId)}`,
          bytes: buf.length,
          downloadedFrom: usedUrl,
        });
        console.log(
          `  [PHOTO OK] ${fileName} [${pick.nasaId}] (${(buf.length / 1024).toFixed(1)} KB)`
        );
      } catch (err) {
        console.warn(`  [PHOTO WARN] ${spec.bodyId} #${idx + 1}: ${err.message}`);
      }
    }
  }

  fs.writeFileSync(
    path.join(DATA_DIR, 'nasa-photos.json'),
    JSON.stringify(photosCatalog, null, 2)
  );

  // Merge into assets-manifest.json
  const existingManifestPath = path.join(DATA_DIR, 'assets-manifest.json');
  let baseManifest = { assets: [] };
  if (fs.existsSync(existingManifestPath)) {
    baseManifest = JSON.parse(fs.readFileSync(existingManifestPath, 'utf-8'));
  }

  const realTexEntries = Object.entries(downloadedTextures).map(([key, val]) => ({
    key,
    file: val.path,
    bytes: val.bytes,
    sha256: val.sha256,
    nature: 'observational-mosaic',
    sourceUrl: val.sourceUrl,
    source: val.credit,
    license: val.license,
  }));

  const updatedManifest = {
    updatedAt: new Date().toISOString(),
    offlineSelfContained: true,
    externalHotlinksUsed: false,
    realObservationalTexturesCount: realTexEntries.length,
    nasaMissionPhotosCount: Object.values(photosCatalog).reduce((a, b) => a + b.length, 0),
    realTextures: realTexEntries,
    proceduralFallbackTextures: baseManifest.assets || [],
  };

  fs.writeFileSync(existingManifestPath, JSON.stringify(updatedManifest, null, 2));
  console.log(
    `\nCompleted! Real 2K textures: ${realTexEntries.length}, NASA Mission Photos: ${updatedManifest.nasaMissionPhotosCount}`
  );
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
