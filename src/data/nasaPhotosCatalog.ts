import nasaPhotosRaw from './nasaPhotos.json';
import deepSkyPhotosRaw from './deepSkyPhotos.json';
import discoveriesPhotosRaw from './discoveriesPhotos.json';
import type { LocalizedText, SpacePhotoItem } from './types';

interface RawDeepSkyPhoto {
  id: string;
  nasaId: string;
  imageUrl: string;
  nasaTitle: string;
  mission: string;
  dateCreated: string;
  credit: string;
  sourceArchiveUrl: string;
}

const DEEP_SKY_CAPTIONS: Record<string, { title: LocalizedText; caption: LocalizedText }[]> = {
  'sgr-a-star': [
    {
      title: {
        tr: 'Sagittarius A* Olay Ufku Gölgesi ve Parlak Plazma Halkası (EHT Modeli)',
        en: 'Sagittarius A* Event Horizon Shadow & Relativistic Ring (EHT Model)',
      },
      caption: {
        tr: 'Samanyolu merkezindeki 4,15 milyon Güneş kütleli kara deliğin 1,3 mm radyo dalga boyunda kütleçekimsel merceklenmeyle oluşan karakteristik üç parlak düğümlü halkası ve merkezi gölgesi.',
        en: 'Characteristic three-knot relativistic emission ring surrounding the shadow of our Milky Way’s 4.15-million-solar-mass central black hole.',
      },
    },
  ],
  m87: [
    {
      title: {
        tr: 'Messier 87 Dev Eliptik Galaksisi ve Relativistik Jeti (Spitzer)',
        en: 'Messier 87 & Bipolar Relativistic Jet Shockwaves (Spitzer)',
      },
      caption: {
        tr: 'NASA Spitzer kızılötesi teleskobuyla görüntülenen M87 galaksisi ve 6,5 milyar Güneş kütleli merkez kara deliğinden fışkıran binlerce ışık yıllık relativistik jetin oluşturduğu şok dalgası.',
        en: 'NASA Spitzer infrared view capturing M87 and shockwaves carved by the 5,000-light-year relativistic jet launched from M87*.',
      },
    },
  ],
  pleiades: [
    {
      title: {
        tr: 'Ülker (Yedi Kız Kardeş) Yıldız Kümesi ve Toz Tülleri (WISE/Spitzer)',
        en: 'The Pleiades Star Cluster & Interstellar Dust Veil',
      },
      caption: {
        tr: '444 ışık yılı uzaklıktaki genç B-tipi Ülker yıldızlarının arasından geçtikleri yıldızlararası toz bulutunu ısıtarak ve saçarak oluşturduğu ipliksi bulutsu.',
        en: 'Infrared and visible portrait of the Seven Sisters illuminating sweeping filaments of interstellar dust.',
      },
    },
    {
      title: {
        tr: 'Spitzer Uzay Teleskobu Gözünden Yedi Kız Kardeş (M45)',
        en: 'The Seven Sisters Pose for NASA’s Spitzer Telescope',
      },
      caption: {
        tr: 'Alcyone, Atlas, Merope ve kardeş yıldızları çevreleyen ince silikat ve karbon tozu ağları.',
        en: 'Spitzer false-color infrared mosaic revealing delicate dust filaments threading through the Pleiades.',
      },
    },
  ],
  'omega-centauri': [
    {
      title: {
        tr: 'Hubble Gözünden Omega Centauri Küresel Yıldız Kümesi',
        en: 'Hubble Portrait of Giant Globular Cluster Omega Centauri',
      },
      caption: {
        tr: 'Samanyolu’nun en büyük küresel yıldız kümesi NGC 5139’un merkezinde birbirine 0,1 ışık yılı kadar yakın parıldayan yüz binlerce kadim yıldız.',
        en: 'Dense stellar core of Omega Centauri sparkling with ancient red giants, sun-like stars, and blue stragglers.',
      },
    },
  ],
  'eagle-nebula': [
    {
      title: {
        tr: 'WISE Kızılötesi Gözünden Kartal Bulutsusu (M16)',
        en: 'The Eagle Nebula Observed in Infrared (NASA WISE)',
      },
      caption: {
        tr: 'Kartal Bulutsusu’nun geniş yıldız doğumevi havzası, sıcak toz kabukları ve merkezdeki genç yıldız kümesi.',
        en: 'Wide-field NASA WISE infrared view of the Eagle Nebula’s warm dust cavity and star-forming pillars.',
      },
    },
    {
      title: {
        tr: 'Hubble Yüksek Çözünürlüklü “Yaratılış Sütunları” (M16)',
        en: 'Hubble High-Definition “Pillars of Creation” in M16',
      },
      caption: {
        tr: 'Genç dev yıldızların morötesi rüzgârlarıyla yontulan 4–5 ışık yılı boyundaki soğuk moleküler hidrojen ve toz sütunları.',
        en: 'Hubble’s iconic high-definition visible-light mosaic of the 5-light-year-tall Pillars of Creation.',
      },
    },
  ],
  'carina-nebula': [
    {
      title: {
        tr: 'James Webb Uzay Teleskobu — “Kozmik Uçurumlar” (NIRCam)',
        en: 'JWST NIRCam — “Cosmic Cliffs” in the Carina Nebula',
      },
      caption: {
        tr: 'JWST’nin ilk bilim görüntülerinden biri olan bu kare, 7 ışık yılı yüksekliğindeki gaz/toz duvarını ve daha önce gizli kalan yüzlerce bebek yıldızı ortaya çıkardı.',
        en: 'JWST NIRCam’s landmark view unveiling hundreds of newborn stars along the 7-light-year-tall Cosmic Cliffs.',
      },
    },
    {
      title: {
        tr: 'Hubble Gözünden Carina Bulutsusu Gaz Kuleleri',
        en: 'Hubble View of Star-Forming Landscape in Carina',
      },
      caption: {
        tr: 'Şiddetli yıldız rüzgârları ve iyonize radyasyonla oyulan gaz sütunları ve karanlık toz kürecikleri.',
        en: 'Hubble visible-light panorama of ionized gas pillars and dark molecular globules inside NGC 3372.',
      },
    },
  ],
  'crab-nebula': [
    {
      title: {
        tr: 'Chandra X-Işını Gözlemevinden Yengeç Pulsarı ve Halkaları',
        en: 'Chandra X-Ray View of the Crab Pulsar, Rings & Jets',
      },
      caption: {
        tr: 'Saniyede 30 kez dönen 25 km çaplı Yengeç Pulsarı’nın oluşturduğu relativistik X-ışını şok halkaları ve çift kutuplu parçacık jetleri.',
        en: 'Chandra X-ray image directly resolving the rapidly spinning Crab Pulsar’s equatorial shock rings and polar jets.',
      },
    },
  ],
  andromeda: [
    {
      title: {
        tr: 'Chandra Gözünden Andromeda Galaksisi (M31) Merkezi',
        en: 'Andromeda Galaxy (M31) Core in X-Rays (Chandra)',
      },
      caption: {
        tr: 'Andromeda’nın merkezindeki süperkütleli kara delik çevresi ve X-ışını ikili yıldız sistemleri.',
        en: 'High-energy X-ray sources and central supermassive black hole region at the heart of Andromeda.',
      },
    },
    {
      title: {
        tr: 'Hubble Yüksek Çözünürlüklü Andromeda Panoraması (PHAT)',
        en: 'Hubble High-Definition Panorama of the Andromeda Galaxy',
      },
      caption: {
        tr: '2,54 milyon ışık yılı uzaktaki komşu sarmal galaksimizin 100 milyondan fazla tekil yıldızı çözen panoramik kesiti.',
        en: 'Sweeping Hubble panorama resolving over 100 million individual stars across Andromeda’s spiral disk.',
      },
    },
  ],
  halley: [
    {
      title: {
        tr: '1986 Yakın Geçişinde Halley Kuyruklu Yıldızı (1P/Halley)',
        en: 'Comet 1P/Halley During Its 1986 Perihelion Apparition',
      },
      caption: {
        tr: 'Halley’nin 1986 geçişinde Güneş rüzgârıyla uzanan parlak koma ve milyonlarca kilometrelik gaz/toz kuyruğu.',
        en: '1986 NASA archival photograph showing Halley’s bright coma and sweeping anti-solar plasma and dust tails.',
      },
    },
  ],
  encke: [
    {
      title: {
        tr: 'MESSENGER Uzay Aracından Encke Kuyruklu Yıldızı (2P/Encke)',
        en: 'MESSENGER Spacecraft Capture of Comet 2P/Encke',
      },
      caption: {
        tr: 'Merkür yörüngesindeki NASA MESSENGER aracının Kasım 2013’te Encke Kuyruklu Yıldızı iç Güneş Sistemi’ne dalarken çektiği görüntü.',
        en: 'Captured by NASA’s MESSENGER orbiter at Mercury as short-period Comet Encke plunged toward perihelion in 2013.',
      },
    },
  ],
  'ring-nebula': [
    {
      title: {
        tr: 'James Webb Gözünden Halka Bulutsusu (M57) ve Dış Halkalar',
        en: 'JWST Portrait of the Ring Nebula (M57) & Outer Shells',
      },
      caption: {
        tr: 'Ölen Güneş benzeri yıldızın uzaya bıraktığı iyonize gaz fıçısı, 20.000 yoğun hidrojen düğümü ve merkezdeki sıcak Beyaz Cüce çekirdek.',
        en: 'JWST infrared view revealing intricate radial filaments, concentric arcs, and the central hot White Dwarf of M57.',
      },
    },
    {
      title: {
        tr: 'Hubble Gözünden Halka Bulutsusu’nun Gerçek Renk Katmanları',
        en: 'Hubble Visible-Light Ionization Rainbow of M57',
      },
      caption: {
        tr: 'İçte mavi helyum, ortada zümrüt oksijen ([O III]) ve dışta kızıl hidrojen/azot emisyonuyla parlayan ikonik halka.',
        en: 'Color-stratified ionization shells glowing in blue helium, green oxygen, and crimson hydrogen/nitrogen.',
      },
    },
  ],
  'voyager-heliosphere': [
    {
      title: {
        tr: 'Voyager 1/2 ve Güneş Sistemi’nin Heliosfer Kalkanı (NASA/JPL)',
        en: 'Voyager Crossing the Heliosphere into Interstellar Space',
      },
      caption: {
        tr: 'Güneş rüzgârının oluşturduğu koruyucu manyetik Heliosfer balonunu aşarak yıldızlararası plazmaya çıkan Voyager 1 ve 2 rotaları.',
        en: 'NASA/JPL visualization of Voyager 1 and 2 crossing the Termination Shock and Heliopause into interstellar space.',
      },
    },
    {
      title: {
        tr: 'Voyager “Altın Plak” (Golden Record — İnsanlığın Kozmik Mesajı)',
        en: 'Preparing the Voyager Golden Record (1977)',
      },
      caption: {
        tr: 'Türkçe dahil 55 dilde selamlama, Dünya sesleri ve görsellerini yıldızlararası uzaya taşıyan altın kaplama bakır plak.',
        en: 'Gold-plated copper phonograph record carrying Earth’s sounds, images, and greetings in 55 languages.',
      },
    },
  ],
  betelgeuse: [
    {
      title: {
        tr: 'Kızıl Üstdev Betelgeuse ve Fırlattığı Toz Kabukları (Herschel/ESA)',
        en: 'Red Supergiant Betelgeuse & Ejected Dust Shells',
      },
      caption: {
        tr: 'Orion’un omzundaki dev yıldız Betelgeuse’ün uzaya savurduğu asimetrik toz yayları ve yıldızlararası ortamla çarpışma şoku.',
        en: 'Far-infrared view showing concentric dust arcs shed by supergiant Betelgeuse plowing into the interstellar medium.',
      },
    },
  ],
  'trappist-1': [
    {
      title: {
        tr: 'TRAPPIST-1 Sisteminin 7 Kayalık Ötegezegeni Karşılaştırması (NASA/JPL)',
        en: 'The Seven Earth-Sized Worlds of TRAPPIST-1',
      },
      caption: {
        tr: 'Kırmızı cüce yıldızlarına olan uzaklıklarına, boyutlarına ve aldıkları enerjiye göre b, c, d, e, f, g ve h gezegenleri.',
        en: 'Comparative portrait of TRAPPIST-1’s seven rocky exoplanets ordered by orbital distance and insolation.',
      },
    },
    {
      title: {
        tr: 'Güncellenmiş TRAPPIST-1 Gezegen Yoğunluk ve Su/Kayaç Modelleri',
        en: 'Updated TRAPPIST-1 Planetary Lineup (Spitzer & Hubble)',
      },
      caption: {
        tr: 'Geçiş zamanlaması ölçümleriyle güncellenen kayalık, okyanuslu ve buzlu yüzey olasılıkları (e, f, g yaşanabilir bölgede!).',
        en: 'Refined science concepts illustrating scorched inner rock, temperate ocean candidates (e, f, g), and icy outer h.',
      },
    },
  ],
  'kilonova-gw170817': [
    {
      title: {
        tr: 'Nötron Yıldızı Çarpışması GW170817 ve Altın Üreten Kilonova (NASA)',
        en: 'Binary Neutron Star Collision & Kilonova GW170817',
      },
      caption: {
        tr: 'Hem LIGO kütleçekim dalgaları hem de uzay/yer teleskoplarıyla yakalanan tarihi çarpışma ve ağır element (altın/platin) sentezi.',
        en: 'Historic multi-messenger neutron-star merger releasing gravitational waves, a gamma-ray burst, and a gold-forging kilonova.',
      },
    },
  ],
  'quasar-lensing': [
    {
      title: {
        tr: 'Hubble Gözünden Kütleçekimsel Merceklenme ve Einstein Halkası',
        en: 'Hubble Captures Gravitational Lensing Einstein Ring (SDSS J1038)',
      },
      caption: {
        tr: 'Ön plandaki dev galaksi kümesinin uzay-zamanı bükerek arkasındaki çok daha uzak galaksilerin ışığını kavisli halkalara dönüştürmesi.',
        en: 'Foreground galaxy cluster warping spacetime to bend light from distant background galaxies into glowing crisp Einstein arcs.',
      },
    },
  ],
  'antennae-galaxies': [
    {
      title: {
        tr: 'Hubble Gözünden Çarpışan Anten Galaksileri (NGC 4038/4039)',
        en: 'Hubble View of the Colliding Antennae Galaxies',
      },
      caption: {
        tr: 'Çarpışan gaz bulutlarının tetiklediği milyarlarca pembe-mavi genç yıldız kümesi (starburst) ve birleşen iki galaksi çekirdeği.',
        en: 'Billions of newborn blue stars and pink hydrogen nurseries ignited as two spiral galaxies merge.',
      },
    },
  ],
  'cosmic-web': [
    {
      title: {
        tr: 'Planck Uzay Gözlemevi ve Kozmik Mikrodalga Arka Plan Işıması (CMB)',
        en: 'Planck & the Cosmic Microwave Background (Relic Big Bang Light)',
      },
      caption: {
        tr: 'Büyük Patlama’dan 380.000 yıl sonra yayılan ilk ışığın tüm gökyüzü sıcaklık dalgalanmaları; bugünkü Kozmik Ağ’ın tohumları.',
        en: 'All-sky map of tiny 2.725 K temperature fluctuations from 380,000 years after the Big Bang that seeded the Cosmic Web.',
      },
    },
  ],
};

const PLANET_CATALOG = nasaPhotosRaw as Record<string, SpacePhotoItem[]>;
const RAW_DEEP: Record<string, RawDeepSkyPhoto[]> = {
  ...(deepSkyPhotosRaw as Record<string, RawDeepSkyPhoto[]>),
  ...(discoveriesPhotosRaw as Record<string, RawDeepSkyPhoto[]>),
};

function buildMergedCatalog(): Record<string, SpacePhotoItem[]> {
  const merged: Record<string, SpacePhotoItem[]> = { ...PLANET_CATALOG };

  for (const [bodyId, rawList] of Object.entries(RAW_DEEP)) {
    if (!rawList || rawList.length === 0) continue;
    const customCaptions = DEEP_SKY_CAPTIONS[bodyId] || [];
    merged[bodyId] = rawList.slice(0, Math.max(1, customCaptions.length || rawList.length)).map((raw, idx) => {
      const meta = customCaptions[idx];
      return {
        id: raw.id,
        nasaId: raw.nasaId,
        imageUrl: raw.imageUrl,
        title: meta ? meta.title : { tr: raw.nasaTitle, en: raw.nasaTitle },
        caption: meta
          ? meta.caption
          : {
              tr: `${raw.nasaTitle} — Resmi NASA / ESA uzay teleskobu gözlem arşivi.`,
              en: `${raw.nasaTitle} — Official NASA / ESA space telescope observation archive.`,
            },
        mission: raw.mission,
        dateCreated: raw.dateCreated,
        credit: raw.credit,
        sourceArchiveUrl: raw.sourceArchiveUrl,
      };
    });
  }

  return merged;
}

const MERGED_CATALOG = buildMergedCatalog();

export function getPhotosForBody(bodyId: string): SpacePhotoItem[] {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const list = MERGED_CATALOG[bodyId] || [];
  if (baseUrl === '/') return list;
  const prefix = baseUrl.replace(/\/$/, '');
  return list.map((item) => ({
    ...item,
    imageUrl: item.imageUrl.startsWith('/') ? `${prefix}${item.imageUrl}` : item.imageUrl,
  }));
}
