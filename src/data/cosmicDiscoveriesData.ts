import type { CelestialBodyData } from './types';

const JPL_EPOCH = 'J2000.0 (2000-01-01T12:00:00Z / JD 2451545.0)';
const ICRS_FRAME = 'ICRS / Equatorial J2000 -> Ecliptic J2000';

export const COSMIC_DISCOVERIES_BODIES: CelestialBodyData[] = [
  // =========================================================================
  // 1. HELIOSPHERE BOUNDARY & VOYAGER 1 INTERSTELLAR PROBE
  // =========================================================================
  {
    id: 'voyager-heliosphere',
    parentId: null,
    category: 'spacecraft',
    subClass: 'interstellar-probe',
    orderFromSun: 90,
    names: {
      tr: 'Voyager 1 & Heliosfer Sınırı (Yıldızlararası Uzay)',
      en: 'Voyager 1 & The Heliosphere (Interstellar Boundary)',
    },
    searchAliases: [
      'voyager',
      'heliosfer',
      'heliosphere',
      'heliopause',
      'altin plak',
      'golden record',
      'uzay araci',
      'yildizlararasi',
    ],
    classificationLabel: {
      tr: 'Yıldızlararası Uzay Aracı & Güneş Manyetik Kalkanı (~166 AU)',
      en: 'Interstellar Probe & Solar Magnetic Bubble (~166 AU)',
    },
    tagline: {
      tr: 'Güneş Sistemi’ni kozmik ışınlardan koruyan dev manyetik kalkanı aşarak yıldızlararası uzaya çıkan insan yapımı en uzak elçi.',
      en: 'Humanity’s farthest emissary—piercing the Sun’s protective magnetic bubble into interstellar space with the Golden Record aboard.',
    },
    overview: {
      tr: 'Güneş Sistemi Plüton’da bitmez: Güneş rüzgârı tüm gezegenleri “Heliosfer” adı verilen ~120 AU yarıçaplı dev bir manyetik plazma balonu içine sarar ve galaktik kozmik radyasyonun %70’ini dışarıda tutar. 5 Eylül 1977’de fırlatılan Voyager 1, Ağustos 2012’de Heliopoz sınırını geçerek yıldızlararası ortama giren ilk insan yapımı nesne olmuştur ve şu anda Dünya’dan ~25 milyar km (~166 AU, ~23 ışık saati) uzaktadır.',
      en: 'The Solar System sits inside the Heliosphere—a giant magnetic bubble blown by the solar wind that deflects ~70% of deadly galactic cosmic rays. Launched in 1977, Voyager 1 crossed the Heliopause at 121 AU in August 2012 and now cruises past ~166 AU (~23 light-hours from Earth) carrying the Golden Record.',
    },
    habitabilityAssessment: {
      tr: 'Heliosfer kalkanı Dünya biyosferini yüksek enerjili galaktik kozmik ışınlardan koruyan kritik bir astrofiziksel kalkandır.',
      en: 'While interstellar space is cold plasma, the Heliosphere itself acts as a vital cosmic-ray shield protecting Earth’s biosphere.',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 258.0, // Ophiuchus direction (~17h 12m, +12°)
      decDeg: 12.0,
      distanceLightYears: 0.00263, // ~166 AU!
      sceneHorizonRadius: 465, // Right outside Kuiper Belt / Pluto!
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 1.8e10, // ~120 AU Heliopause nose distance
      equatorialRadiusKm: 1.8e10,
      diameterKm: 3.6e10,
      massKg: 721.9, // Voyager 1 launch mass kg!
      earthMassRatio: 1.2e-22,
      volumeKm3: 1,
      densityGcm3: 0,
      surfaceGravityMs2: 0,
      escapeVelocityKms: 16.9, // Hyperbolic excess velocity 16.9 km/s!
      siderealRotationHours: 0,
      solarDayHours: null,
      axialTiltDeg: 0,
      meanOrbitalSpeedKms: 16.99,
      siderealOrbitDays: 0,
      semiMajorAxisAu: 166,
      semiMajorAxisKm: 24830000000,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 3.7, // Hyperbolic escape trajectory
      orbitalInclinationDeg: 35.7,
      temperatureK: {
        min: 3,
        mean: 30000,
        max: 50000,
        measurementType: {
          tr: 'Heliopoz “ateş duvarı” seyrek plazma sıcaklığı ~30.000–50.000 K (çok düşük yoğunluklu)',
          en: 'Ultra-tenuous Heliopause plasma ~30,000–50,000 K (spacecraft stays cold due to near-vacuum density)',
        },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: false,
      magneticField: {
        tr: 'Güneş’in sarmal Parker manyetik alanı ile Samanyolu’nun yıldızlararası manyetik alanının çarpıştığı sınır (Heliopoz).',
        en: 'Boundary where the solar Parker spiral magnetic field presses against the interstellar magnetic field.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'Santimetreküpte yalnızca ~0,1 parçacık bulunan yıldızlararası hidrojen/helyum plazması (Güneş rüzgârından ~40 kat daha yoğun).',
        en: 'Interstellar plasma of ~0.1 protons/cm³—40× denser than the outer solar wind inside the heliosheath.',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'p⁺, H', name: { tr: 'Yıldızlararası Hidrojen Plazması', en: 'Interstellar Hydrogen Plasma' }, percentage: 90, color: '#38bdf8' },
        { formula: 'He⁺', name: { tr: 'İyonize Helyum ve Kozmik Işınlar', en: 'Helium Ions & Cosmic Rays' }, percentage: 10, color: '#a78bfa' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'Voyager 1/2 yerinde plazma ölçümleri ve NASA IBEX enerjik nötr atom haritalaması.',
        en: 'Measured in situ by Voyager 1 & 2 plasma-wave instruments and mapped globally by NASA’s IBEX satellite.',
      },
      layers: [
        {
          id: 'helio-pause',
          name: { tr: 'Heliopoz (Yıldızlararası Sınır, ~121 AU)', en: 'Heliopause (~121 AU Interstellar Boundary)' },
          depthOrThicknessKm: '~18 milyar km burun mesafesi',
          temperatureRangeK: '~30.000 – 50.000 K plazma',
          composition: { tr: 'Güneş rüzgârı basıncının yıldızlararası ortamla dengelendiği dış kabuk', en: 'Outer magnetic shield balancing solar wind against interstellar pressure' },
          color: '#38bdf8',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'helio-sheath',
          name: { tr: 'Heliokılıf (Heliosheath, 85–121 AU)', en: 'Heliosheath Turbulent Zone (85–121 AU)' },
          depthOrThicknessKm: '~35 AU kalınlığında türbülanslı kabuk',
          temperatureRangeK: '~100.000 K seyrek iyonlar',
          composition: { tr: 'Yavaşlamış ve sıkışmış manyetik güneş rüzgârı köpükleri', en: 'Decelerated, compressed solar wind magnetic bubbles' },
          color: '#818cf8',
          outerRadiusRatio: 0.82,
        },
        {
          id: 'helio-shock',
          name: { tr: 'Sonlanma Şoku (Termination Shock, ~85–94 AU)', en: 'Termination Shock (~85–94 AU)' },
          depthOrThicknessKm: '~13–14 milyar km yarıçap',
          temperatureRangeK: 'Süpersonik -> ses altı geçiş',
          composition: { tr: '400 km/s süpersonik güneş rüzgârının aniden ses altı hıza düştüğü şok dalgası', en: 'Standing shockwave where 400 km/s solar wind abruptly drops subsonic' },
          color: '#fbbf24',
          outerRadiusRatio: 0.62,
        },
      ],
    },
    missions: [
      {
        name: 'Voyager 1 & Voyager 2',
        agency: 'NASA / JPL',
        launchYear: 1977,
        status: 'active',
        summary: {
          tr: '47+ yıldır çalışan plütonyum-238 RTG güç kaynaklarıyla yıldızlararası ortamdan doğrudan veri gönderen ikiz kaşifler (Altın Plak taşıyıcıları).',
          en: 'Powered by Pu-238 RTGs for nearly five decades, returning direct plasma and magnetic telemetry from interstellar space.',
        },
      },
      {
        name: 'IBEX & IMAP',
        agency: 'NASA',
        launchYear: 2008,
        status: 'active',
        summary: {
          tr: 'Heliosfer sınırındaki gizemli “IBEX Şeridi”ni ve güneş kalkanının 3B şeklini haritalıyor.',
          en: 'Maps energetic neutral atoms rebounding from the edge of the Heliosphere.',
        },
      },
    ],
    facts: [
      {
        tr: 'Voyager 1’den gönderilen ışık hızındaki bir radyo sinyalinin Dünya’daki NASA Derin Uzay Ağı antenlerine ulaşması tek yönde ~23 saat sürer!',
        en: 'Radio signals traveling at the speed of light from Voyager 1 now take ~23 hours one-way just to reach Earth!',
      },
      {
        tr: 'Üzerindeki altın kaplama bakır “Altın Plak”ta (Carl Sagan başkanlığında hazırlandı) Türkçe dahil 55 dilde selamlama (“Sayın Türkçe bilen arkadaşlarımız, sabah şerifleriniz hayrolsun”), doğa sesleri ve müzikler yer alır!',
        en: 'Its gold-plated copper Golden Record carries greetings in 55 languages (including Turkish!), Earth sounds, and music for any future spacefarer.',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: '3B Voyager 1 uzay aracı modeli (3,7 m çanak anten, RTG kolu, Altın Plak) ve yarı saydam manyetik Heliopoz şok kalkanı.',
        en: '3D Voyager 1 spacecraft model (high-gain dish, RTG & magnetometer booms, Golden Record) piercing the translucent Heliopause bow shield.',
      },
      sourceCredit: 'COSMOS 3D Spacecraft & Heliosphere Model + NASA JPL Voyager Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#fbbf24',
      secondaryColor: '#38bdf8',
      orbitLineColor: '#fbbf24',
      roughness: 0.35,
      metalness: 0.75,
      educationalRadius: 5.5,
    },
    sources: [
      {
        provider: 'NASA JPL',
        title: 'Voyager Mission Status & Interstellar Boundary',
        url: 'https://science.nasa.gov/mission/voyager/',
        referenceDate: '2025-02',
      },
    ],
  },

  // =========================================================================
  // 2. RED SUPERGIANT STAR BETELGEUSE (ALSO COMPARABLE IN 3D SIZE MODE!)
  // =========================================================================
  {
    id: 'betelgeuse',
    parentId: null,
    category: 'star',
    subClass: 'red-supergiant',
    orderFromSun: 95,
    names: { tr: 'Betelgeuse (Kızıl Üstdev Yıldız — Alpha Orionis)', en: 'Betelgeuse (Red Supergiant — Alpha Orionis)' },
    searchAliases: ['alpha orionis', 'betelgeuse', 'kizil ustdev', 'red supergiant', 'avci', 'orion', 'supernova adayi'],
    classificationLabel: { tr: 'M1-2 Kızıl Üstdev Yıldız (Süpernova Adayı)', en: 'M1-2 Ia-ab Red Supergiant Star' },
    tagline: {
      tr: 'Güneş’in yerine konulsa Merkür, Venüs, Dünya ve Mars’ı yutup Jüpiter yörüngesine dayanacak devasa kaynayan yıldız!',
      en: 'Colossal boiling red supergiant ~764× wider than the Sun—large enough to engulf Mars and reach toward Jupiter!',
    },
    overview: {
      tr: 'Avcı (Orion) takımyıldızının sol omzunda parlayan Betelgeuse (~548 ışık yılı), ömrünün son evresindeki devasa bir kızıl üstdevdir. Çapı Güneş’in yaklaşık 764 katıdır (~1,06 milyar km). Yüzeyinde Güneş Sistemi büyüklüğünde dev konveksiyon hücreleri kaynar; 2019–2020’deki “Büyük Kararma” olayında uzaya devasa bir toz bulutu püskürttüğü Hubble tarafından kanıtlanmıştır.',
      en: 'Marking Orion’s shoulder ~548 light-years away, Betelgeuse is a dying red supergiant ~764 times the Sun’s radius (~1.06 billion km across). Giant planet-orbit-sized convection plumes boil across its bloated photosphere, periodically ejecting vast dust clouds before its eventual core-collapse supernova.',
    },
    habitabilityAssessment: {
      tr: 'Kararsız parlaklık değişimleri, dev kütle kaybı rüzgârları ve önümüzdeki ~100.000 yıl içinde beklenen Tip II süpernova patlaması nedeniyle yaşanabilir değildir.',
      en: 'Uninhabitable due to extreme mass-loss winds and impending Type II core-collapse supernova within ~100,000 years.',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 88.7929,
      decDeg: 7.4071,
      distanceLightYears: 548,
      sceneHorizonRadius: 530,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 531500000, // ~764 Solar radii! (Fantastic in Size Comparison Mode!)
      equatorialRadiusKm: 531500000,
      diameterKm: 1063000000,
      massKg: 3.38e31, // ~17 solar masses
      earthMassRatio: 5.66e6,
      volumeKm3: 6.28e26, // ~445 million Suns in volume!
      densityGcm3: 1e-7,
      surfaceGravityMs2: 0.003,
      escapeVelocityKms: 68,
      siderealRotationHours: 260000, // ~30 years
      solarDayHours: null,
      axialTiltDeg: 20,
      meanOrbitalSpeedKms: 30,
      siderealOrbitDays: 0,
      semiMajorAxisAu: null,
      semiMajorAxisKm: 5.18e15,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0,
      orbitalInclinationDeg: 0,
      temperatureK: {
        min: 3100,
        mean: 3600,
        max: 1e8,
        measurementType: { tr: 'Soğuk kızıl fotosfer ~3.600 K (çekirdekte helyum/karbon füzyonu >10⁸ K)', en: 'Cool crimson photosphere ~3,600 K (>10⁸ K helium/carbon-fusing core)' },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: false,
      magneticField: {
        tr: 'Dev konveksiyon hücrelerinin sürdüğü ~1 Gauss yerel yüzey manyetik alanı.',
        en: 'Local surface magnetic fields (~1 Gauss) driven by super-granulation convection.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'Yıldız yarıçapının katlarca ötesine yayılan su buharı, karbonmonoksit, silikat ve alüminyum oksit toz kabukları.',
        en: 'Extended MOLsphere of water vapor, CO, and condensing silicate/alumina dust shells stretching to puluhan AU.',
      },
      surfacePressureBar: null,
      scaleHeightKm: 12000000,
      components: [
        { formula: 'H', name: { tr: 'Hidrojen', en: 'Hydrogen' }, percentage: 70, color: '#f97316' },
        { formula: 'He', name: { tr: 'Helyum', en: 'Helium' }, percentage: 28, color: '#fbbf24' },
        { formula: 'TiO, CO, Silikat Toz', name: { tr: 'Titanyum Oksit ve Toz Kabukları', en: 'Titanium Oxide & Dust Shells' }, percentage: 2, color: '#ef4444' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: true,
      modelNote: {
        tr: 'Üstdev yıldız evrimi “soğan kabuğu” nükleer füzyon katmanları modeli.',
        en: 'Massive-star late evolutionary “onion-shell” nuclear burning architecture.',
      },
      layers: [
        {
          id: 'betel-envelope',
          name: { tr: 'Şişkin Konvektif Hidrojen Zarfı (~764 R☉)', en: 'Bloated Convective H Envelope (~764 R☉)' },
          depthOrThicknessKm: '~530 milyon km yarıçap',
          temperatureRangeK: '3.600 K – 100.000 K',
          composition: { tr: 'Vakuma yakın düşüklükte yoğunlukta kaynayan dev plazma hücreleri', en: 'Ultra-tenuous boiling plasma plumes larger than Earth’s orbit' },
          color: '#ef4444',
          outerRadiusRatio: 1.0,
          isTheoretical: true,
        },
        {
          id: 'betel-core',
          name: { tr: 'Helyum / Karbon Füzyon Çekirdeği', en: 'Helium & Carbon Fusing Core' },
          depthOrThicknessKm: 'Dünya–Güneş boyutlarında yoğun merkez',
          temperatureRangeK: '100.000.000 K – 600.000.000 K',
          composition: { tr: 'Demir çekirdek çöküşüne (süpernovaya) doğru ilerleyen ağır element katmanları', en: 'Heavy-element fusion shells progressing toward iron core collapse' },
          color: '#fef08a',
          outerRadiusRatio: 0.18,
          isTheoretical: true,
        },
      ],
    },
    missions: [
      {
        name: 'Hubble, ALMA & ESO VLT SPHERE',
        agency: 'NASA / ESA / ESO',
        launchYear: 2020,
        status: 'active',
        summary: {
          tr: 'Güneş dışında yüzeyi doğrudan disk olarak çözümlenen ilk yıldız; 2020 Büyük Kararma toz püskürmesi görüntülendi.',
          en: 'First star beyond the Sun to have its surface directly resolved; VLT & Hubble imaged its dramatic 2020 Great Dimming dust ejection.',
        },
      },
    ],
    facts: [
      {
        tr: 'Yalnızca ~10 milyon yaşındadır (Güneş 4,6 milyar yaşındadır!), ancak dev kütlesi nedeniyle yakıtını çok hızlı tüketip ömrünün sonuna gelmiştir. Patladığında Dünya için tehlike oluşturmaz ama gökyüzünde dolunay kadar parlak görünür!',
        en: 'Only ~10 million years old, Betelgeuse burned through its fuel rapidly; when it goes supernova, it will shine as brightly as the full Moon in Earth’s daytime sky while posing zero danger at 548 ly!',
      },
      {
        tr: 'İpucu: Üst menüden “Karşılaştır” moduna geçip “Güneş – Betelgeuse” önayarını seçerek Güneş’in Betelgeuse yanında nasıl minik bir nokta kaldığını 3B görebilirsiniz!',
        en: 'Tip: Open “Compare” mode and pick “Sun – Betelgeuse” to witness in true 3D scale how Betelgeuse dwarfs our Sun!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: 'ALMA/VLT gözlemlerine uygun dev konveksiyon hücreleri ve yıldız çevresi toz kabuklarını simüle eden 3B GLSL kızıl üstdev modeli.',
        en: '3D GLSL boiling super-granulation photosphere and circumstellar dust shells calibrated to VLT/ALMA.',
      },
      sourceCredit: 'COSMOS Red Supergiant Shader + NASA Herschel/Hubble Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#ef4444',
      secondaryColor: '#f97316',
      orbitLineColor: '#f87171',
      roughness: 1.0,
      metalness: 0.0,
      educationalRadius: 6.4,
    },
    sources: [
      {
        provider: 'Nature (Montargès et al. 2021) / NASA Hubble',
        title: 'A dusty veil shading Betelgeuse during its Great Dimming',
        url: 'https://images.nasa.gov/details/PIA16680',
        referenceDate: '2023-06',
      },
    ],
  },

  // =========================================================================
  // 3. EXOPLANET SYSTEM: TRAPPIST-1 & HABITABLE ZONE
  // =========================================================================
  {
    id: 'trappist-1',
    parentId: null,
    category: 'exoplanet-system',
    subClass: 'exoplanet-trap',
    orderFromSun: 105,
    names: {
      tr: 'TRAPPIST-1 Ötegezegen Sistemi (7 Kayalık Dünya)',
      en: 'TRAPPIST-1 Exoplanet System (7 Earth-Sized Worlds)',
    },
    searchAliases: [
      'trappist',
      'otegezegen',
      'exoplanet',
      'yasanabilir bolge',
      'habitable zone',
      'goldilocks',
      'jwst',
    ],
    classificationLabel: {
      tr: 'Ultra Soğuk Kırmızı Cüce & 7 Karasal Ötegezegen (~40,7 Iy)',
      en: 'M8V Ultra-Cool Dwarf Star & 7 Terrestrial Exoplanets (~40.7 ly)',
    },
    tagline: {
      tr: 'Üçü sıvı suyun var olabileceği yeşil “Yaşanabilir Bölge” kuşağında dolanan, Dünya boyutlarında 7 kayalık gezegenli sistem!',
      en: 'Seven Earth-sized rocky worlds—three orbiting inside the temperate liquid-water Habitable Zone!',
    },
    overview: {
      tr: 'İnsanlığın bugüne kadar Güneş Sistemi dışında keşfettiği 5.800’den fazla ötegezegen arasında en çarpıcı laboratuvar 40,7 ışık yılı uzaklıktaki TRAPPIST-1 sistemidir. Jüpiter’den yalnızca biraz büyük olan ultra soğuk kırmızı cüce yıldızın etrafında Merkür yörüngesinden çok daha dar bir alana sığmış 7 Dünya boyutlu gezegen (b, c, d, e, f, g, h) rezonans halinde döner. e, f ve g gezegenleri yüzeyde sıvı su okyanuslarına izin veren “Yaşanabilir Bölge” (yeşil halka) içindedir.',
      en: 'Among >5,800 confirmed exoplanets, TRAPPIST-1 (40.7 light-years away in Aquarius) hosts the most Earth-sized habitable-zone worlds known: seven rocky planets packed tighter than Mercury’s orbit around a Jupiter-sized red dwarf, with planets e, f, and g nestled inside the green liquid-water Habitable Zone.',
    },
    habitabilityAssessment: {
      tr: 'JWST 2023’te içteki b ve c gezegenlerinin yoğun atmosferlerini kaybettiğini ölçtü; şu anda tüm gözler yaşanabilir bölgedeki en güçlü okyanus/atmosfer adayı TRAPPIST-1e üzerindedir!',
      en: 'JWST MIRI ruled out thick atmospheres on scorched inner planets b & c in 2023, focusing intense spectroscopic searches on temperate habitable-zone world TRAPPIST-1e.',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 346.622,
      decDeg: -5.0414,
      distanceLightYears: 40.66,
      sceneHorizonRadius: 515,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 84180, // Star radius = 0.121 R_sun (barely larger than Jupiter's 69,911 km!)
      equatorialRadiusKm: 84180,
      diameterKm: 168360,
      massKg: 1.786e29, // 0.0898 M_sun
      earthMassRatio: 29900,
      volumeKm3: 2.5e15,
      densityGcm3: 59.7,
      surfaceGravityMs2: 1680,
      escapeVelocityKms: 426,
      siderealRotationHours: 79.2,
      solarDayHours: null,
      axialTiltDeg: 0,
      meanOrbitalSpeedKms: 45,
      siderealOrbitDays: 6.1, // TRAPPIST-1e orbital period = 6.10 days!
      semiMajorAxisAu: 0.02928, // TRAPPIST-1e semi-major axis AU
      semiMajorAxisKm: 3.847e14,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0.005,
      orbitalInclinationDeg: 89.7,
      temperatureK: {
        min: 170,
        mean: 2566,
        max: 2566,
        measurementType: {
          tr: 'Yıldız yüzeyi 2.566 K / Gezegen denge sıcaklıkları: 400 K (b) -> 251 K (e) -> 173 K (h)',
          en: 'Star 2,566 K / Planet equilibrium: 400 K (b) -> 251 K (e) -> 173 K (h)',
        },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: false,
      magneticField: {
        tr: 'Kırmızı cüce yıldızın güçlü manyetik patlamaları (flares) yakın yörüngedeki gezegen atmosferlerini sınar.',
        en: 'Strong M-dwarf magnetic flares test atmospheric retention across the tightly packed planetary chain.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'İç gezegenler (b, c) çıplak kayalık görünürken, yaşanabilir bölgedeki e, f ve g gezegenlerinde N₂/CO₂/H₂O ikincil atmosferleri JWST ile araştırılmaktadır.',
        en: 'Inner planets b & c appear airless rock; temperate e, f, and g are actively probed by JWST transmission spectroscopy for N₂/CO₂/H₂O atmospheres.',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'b, c (Sıcak Kayalık)', name: { tr: 'İç Kavrulmuş Bölge (0,011–0,015 AU)', en: 'Scorched Inner Zone (b, c)' }, percentage: 28, color: '#fb923c' },
        { formula: 'd, e, f, g (Yaşanabilir)', name: { tr: 'Ilıman Sıvı Su Kuşağı (0,022–0,047 AU)', en: 'Temperate Habitable Zone (d, e, f, g)' }, percentage: 57, color: '#34d399' },
        { formula: 'h (Buzlu Dış Dünya)', name: { tr: 'Soğuk Dış Bölge (0,062 AU)', en: 'Frozen Outer Zone (h)' }, percentage: 15, color: '#60a5fa' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'Spitzer/Hubble geçiş zamanlaması değişimleriyle (TTV, Agol vd. 2021) 7 gezegenin de yoğunlukları Dünya’nın %1–8 yakını hassasiyetle ölçülmüştür!',
        en: 'Transit-timing variations (Agol et al. 2021) measured all 7 planet masses and densities to ~3% precision.',
      },
      layers: [
        {
          id: 'trap-hz',
          name: { tr: 'Yeşil Yaşanabilir Bölge Halkası (e, f, g)', en: 'Green Liquid-Water Habitable Zone (e, f, g)' },
          depthOrThicknessKm: '0,024 – 0,050 AU (Yörüngeler: 6,1 – 12,3 gün)',
          temperatureRangeK: '198 K – 265 K denge sıcaklığı',
          composition: { tr: 'Uygun sera atmosferiyle yüzeyde sıvı su okyanuslarının kararlı kalabileceği bölge', en: 'Circumstellar Goldilocks annulus where surface liquid water can persist' },
          color: '#34d399',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'trap-star',
          name: { tr: 'TRAPPIST-1 Kırmızı Cüce Yıldızı', en: 'TRAPPIST-1 Ultra-Cool M8V Star' },
          depthOrThicknessKm: '84.180 km yarıçap (Jüpiter’in yalnızca 1,2 katı!)',
          temperatureRangeK: '2.566 K yüzey',
          composition: { tr: 'Trilyonlarca yıl yanacak ultra uzun ömürlü düşük kütleli yıldız', en: 'Ultra-long-lived hydrogen-fusing red dwarf (10-trillion-year lifespan!)' },
          color: '#ef4444',
          outerRadiusRatio: 0.35,
        },
      ],
    },
    missions: [
      {
        name: 'TRAPPIST, Spitzer & James Webb (JWST)',
        agency: 'ESO / NASA / ESA / CSA',
        launchYear: 2017,
        status: 'active',
        summary: {
          tr: '2017’de Spitzer ile 7 gezegen duyuruldu; JWST şu anda gezegenlerin yıldız önünden geçişlerinde atmosfer izlerini arıyor.',
          en: 'Announced in 2017 via TRAPPIST & Spitzer; JWST is conducting a landmark multi-year atmospheric survey.',
        },
      },
    ],
    facts: [
      {
        tr: 'TRAPPIST-1e gezegeninin yüzeyinde dursaydınız, gökyüzünde diğer 6 komşu gezegeni nokta gibi değil, Dünya’dan görünen Ay’dan daha büyük hilaller halinde görürdünüz!',
        en: 'Standing on TRAPPIST-1e, neighboring planets would appear in the sky not as pinpoints of light, but as crescent worlds larger than Earth’s Moon!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: 'Merkezde kızıl cüce yıldız, yeşil yarı saydam Yaşanabilir Bölge halkası ve gerçek periyot oranlarıyla dönen 7 kayalık ötegezegen 3B modeli.',
        en: 'Interactive 3D mini-system showing the red dwarf star, translucent green Habitable Zone ring, and all 7 orbiting rocky exoplanets.',
      },
      sourceCredit: 'COSMOS 3D Exoplanet System Visualizer + NASA/JPL-Caltech Spitzer Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#34d399',
      secondaryColor: '#ef4444',
      orbitLineColor: '#34d399',
      roughness: 0.5,
      metalness: 0.0,
      educationalRadius: 8.2,
    },
    sources: [
      {
        provider: 'NASA Exoplanet Archive / Nature (Gillon et al. 2017; Agol et al. 2021)',
        title: 'Seven temperate terrestrial planets around the nearby ultracool dwarf star TRAPPIST-1',
        url: 'https://images.nasa.gov/details/PIA22094',
        referenceDate: '2024-06',
      },
    ],
  },

  // =========================================================================
  // 4. SUN'S FUTURE FATE: RING NEBULA M57 & CENTRAL WHITE DWARF
  // =========================================================================
  {
    id: 'ring-nebula',
    parentId: null,
    category: 'nebula',
    subClass: 'planetary-nebula',
    orderFromSun: 124,
    names: {
      tr: 'Halka Bulutsusu & Beyaz Cüce (M57 — Güneş’in Geleceği)',
      en: 'Ring Nebula & White Dwarf (M57 — Future Fate of Sun-Like Stars)',
    },
    searchAliases: ['m57', 'ngc 6720', 'ring nebula', 'halka bulutsusu', 'beyaz cuce', 'white dwarf', 'gezegensel bulutsu'],
    classificationLabel: {
      tr: 'Gezegensel Bulutsu & Beyaz Cüce Çekirdek (~2.570 Iy)',
      en: 'Planetary Nebula & Central White Dwarf (~2,570 ly)',
    },
    tagline: {
      tr: 'Yaklaşık 5 milyar yıl sonra kendi Güneş’imizin de dönüşeceği, ölen bir yıldızın uzaya bıraktığı gökkuşağı gaz halkası ve sıcak beyaz cüce kalbi.',
      en: 'Glowing rainbow shroud cast off by a dying Sun-like star around its hot Earth-sized White Dwarf core.',
    },
    overview: {
      tr: 'Yıldızların %97’si (kendi Güneş’imiz dahil!) süpernovayla patlamak yerine ömrünün sonunda şişip dış katmanlarını uzaya üfler ve “Gezegensel Bulutsu” oluşturur. Çalgı (Lyra) takımyıldızında 2.570 ışık yılı uzaklıktaki Halka Bulutsusu (M57), merkezde Dünya büyüklüğünde ve ~120.000 K sıcaklığındaki Beyaz Cüce çekirdeğin morötesi ışığıyla parlayan 3 boyutlu bir gaz fıçısıdır.',
      en: '97% of stars—including our Sun in ~5 billion years—end their lives not in supernovae, but by shedding concentric gas shells illuminated by an exposed ~120,000 K White Dwarf core. JWST’s 2023 observations revealed 20,000 dense globules and radial spikes framing M57’s glowing barrel.',
    },
    habitabilityAssessment: {
      tr: 'Kırmızı dev evresinde iç gezegenler yutulur; ancak bazı beyaz cücelerin etrafında hayatta kalan dış gezegen kalıntıları keşfedilmiştir.',
      en: 'Inner planets are engulfed during the preceding red-giant phase, though outer planetary survivors have been detected around white dwarfs.',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 283.396,
      decDeg: 33.029,
      distanceLightYears: 2570,
      sceneHorizonRadius: 575,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 1.23e13, // ~1.3 ly main ring radius
      equatorialRadiusKm: 1.23e13,
      diameterKm: 2.46e13,
      massKg: 1.22e30, // ~0.61 M_sun white dwarf + 0.2 M_sun ionized shell
      earthMassRatio: 204000,
      volumeKm3: 7.8e39,
      densityGcm3: 0,
      surfaceGravityMs2: 1.0e6, // On the White Dwarf surface!
      escapeVelocityKms: 4500,
      siderealRotationHours: 0,
      solarDayHours: null,
      axialTiltDeg: 30,
      meanOrbitalSpeedKms: 25, // Shell expansion ~20–30 km/s
      siderealOrbitDays: 0,
      semiMajorAxisAu: null,
      semiMajorAxisKm: 2.43e16,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0,
      orbitalInclinationDeg: 0,
      temperatureK: {
        min: 100,
        mean: 10000,
        max: 125000,
        measurementType: { tr: 'Gaz halkası ~10.000 K / Merkez Beyaz Cüce ~125.000 K', en: 'Ionized shell ~10,000 K / Central White Dwarf ~125,000 K' },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: true,
      magneticField: {
        tr: 'Merkezdeki beyaz cüceye eşlik eden ikili yıldız yoldaşının şekillendirdiği eliptik kavite ve çok kutuplu loblar.',
        en: 'Bipolar cavity and concentric outer arcs sculpted by a binary companion orbiting the dying star.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'İyonizasyon enerjisine göre içten dışa renk değiştiren katmanlar: merkezde mavi Helyum (He II), ortada zümrüt yeşili Oksijen ([O III]), dışta kızıl Hidrojen/Azot (Hα / [N II]).',
        en: 'Color-stratified ionization rainbow: blue He II core, emerald [O III] ring, and crimson outer Hα/[N II] shell.',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'Hα, [N II]', name: { tr: 'Dış Kızıl Hidrojen & Azot Kabuğu', en: 'Outer Crimson Hα / [N II] Rim' }, percentage: 55, color: '#f43f5e' },
        { formula: '[O III]', name: { tr: 'Orta Zümrüt Oksijen Halkası', en: 'Emerald [O III] Main Ring' }, percentage: 35, color: '#10b981' },
        { formula: 'He II', name: { tr: 'Sıcak İç Mavi Helyum Boşluğu', en: 'Inner Hot Blue Helium Core' }, percentage: 10, color: '#38bdf8' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'JWST NIRCam/MIRI (2023) ve Hubble 3B spektroskopik hız haritalaması.',
        en: '3D prolate ellipsoid barrel structure mapped by Hubble spectroscopy and 2023 JWST imaging.',
      },
      layers: [
        {
          id: 'm57-outer',
          name: { tr: 'Kızıl Hα / Moleküler H₂ Dış Dikenli Halka', en: 'Outer Crimson H₂ Spikes & Concentric Arcs' },
          depthOrThicknessKm: '~2,6 ışık yılı dış hale',
          temperatureRangeK: '500 K – 8.000 K',
          composition: { tr: '20.000 yoğun moleküler hidrojen küreciği ve PAH molekülleri', en: '20,000 dense H₂ globules and polycyclic aromatic hydrocarbons' },
          color: '#f43f5e',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'm57-green',
          name: { tr: 'Parlak Yeşil-Turkuaz [O III] Ana Halka', en: 'Luminous Emerald [O III] Torus' },
          depthOrThicknessKm: '~1 ışık yılı çap',
          temperatureRangeK: '~10.000 – 12.000 K',
          composition: { tr: 'Çift iyonize oksijen ve helyum gazı', en: 'Doubly ionized oxygen glowing at 500.7 nm' },
          color: '#10b981',
          outerRadiusRatio: 0.68,
        },
        {
          id: 'm57-wd',
          name: { tr: 'Merkez Beyaz Cüce Çekirdek', en: 'Central Carbon-Oxygen White Dwarf' },
          depthOrThicknessKm: '~Dünya boyutunda (~12.000 km çap, 0,61 M☉)',
          temperatureRangeK: '~125.000 K yüzey',
          composition: { tr: 'Elektron dejenere karbon-oksijen yıldız kalbi', en: 'Electron-degenerate carbon-oxygen stellar core cooling over billions of years' },
          color: '#ffffff',
          outerRadiusRatio: 0.14,
        },
      ],
    },
    missions: [
      {
        name: 'James Webb (2023) & Hubble Space Telescope',
        agency: 'NASA / ESA / CSA',
        launchYear: 2023,
        status: 'active',
        summary: {
          tr: 'JWST Ağustos 2023’te halkanın dışındaki 10 eşmerkezli yayı ve içteki 20.000 hidrojen düğümünü görüntüledi.',
          en: 'JWST’s August 2023 images revealed 10 concentric outer arcs carved every 280 years by a hidden binary companion.',
        },
      },
    ],
    facts: [
      {
        tr: 'Adında “Gezegensel Bulutsu” geçmesine rağmen gezegenlerle hiçbir ilgisi yoktur; 18. yüzyıl teleskoplarında Uranüs gibi yuvarlak gezegen disklerine benzetildikleri için bu tarihi adı almışlardır!',
        en: 'Despite the historical name “Planetary Nebula,” they have nothing to do with planets—18th-century astronomers coined the term because their round disks resembled Uranus!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: 'İçten dışa mavi He II, yeşil [O III] ve kızıl Hα renk katmanlı 3B halka simidi + merkezdeki sıcak Beyaz Cüce.',
        en: '3D color-stratified ionization torus (He II / [O III] / Hα) surrounding the pinpoint central White Dwarf.',
      },
      sourceCredit: 'COSMOS 3D Planetary Nebula Shader + NASA/ESA/CSA JWST & Hubble Archives',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#10b981',
      secondaryColor: '#f43f5e',
      orbitLineColor: '#34d399',
      roughness: 0.3,
      metalness: 0.0,
      educationalRadius: 7.4,
    },
    sources: [
      {
        provider: 'NASA / ESA / CSA JWST (Wesson et al. 2023)',
        title: 'JWST observations of the Ring Nebula (M57)',
        url: 'https://images.nasa.gov/details/NHQ202207120012',
        referenceDate: '2023-08',
      },
    ],
  },

  // =========================================================================
  // 5. GRAVITATIONAL WAVES & KILONOVA (BINARY NEUTRON STAR MERGER GW170817)
  // =========================================================================
  {
    id: 'kilonova-gw170817',
    parentId: null,
    category: 'cosmology',
    subClass: 'kilonova-gw',
    orderFromSun: 140,
    names: {
      tr: 'Kilonova & Kütleçekim Dalgaları (GW170817 Nötron Yıldızı Çarpışması)',
      en: 'Kilonova & Gravitational Waves (GW170817 Neutron Star Merger)',
    },
    searchAliases: [
      'gw170817',
      'kilonova',
      'kutlecekim dalgalari',
      'gravitational waves',
      'ligo',
      'notron yildizi carpismasi',
      'altin',
      'platin',
    ],
    classificationLabel: {
      tr: 'Uzay-Zaman Dalgaları & Ağır Element (Altın/Platin) Sentezi (~130 Mly)',
      en: 'Multi-Messenger Gravitational-Wave & Kilonova Event (~130 Mly)',
    },
    tagline: {
      tr: 'Uzay-zamanın dokusunu dalgalandıran iki nötron yıldızının sarmal çarpışması ve evrendeki altın ile platinin doğduğu kozmik ocak!',
      en: 'Two ultra-dense neutron stars spiraling together—rippling the fabric of spacetime itself and forging cosmic gold and platinum!',
    },
    overview: {
      tr: '17 Ağustos 2017’de (GW170817) insanlık bilim tarihinde bir ilki başardı: LIGO ve Virgo dedektörleri 130 milyon ışık yılı uzakta birbirine sarmal çizerek çarpan iki nötron yıldızının yaydığı “Kütleçekim Dalgalarını” (uzay-zaman bükülme dalgalarını) yakaladı ve 1,7 saniye sonra Fermi/Hubble/Spitzer dahil 70 gözlemevi aynı noktadaki “Kilonova” parlamasını gördü! Parmağınızdaki altının ve platinin büyük bölümü bu tür çarpışmalarda üretilmiştir.',
      en: 'On August 17, 2017, humanity inaugurated multi-messenger astronomy: LIGO/Virgo detected spacetime ripples (Gravitational Waves) from two inspiraling neutron stars 130 Mly away in NGC 4993, followed 1.7 seconds later by a gamma-ray burst and a lanthanide-rich Kilonova forging hundreds of Earth-masses of pure gold and platinum.',
    },
    habitabilityAssessment: {
      tr: 'Kısa gama ışını patlaması yakın çevresinde yıkıcıdır; ancak ağır r-süreci elementlerini (altın, platin, iyot, uranyum) galaksilere kazandıran temel kaynaktır.',
      en: 'Produces lethal short gamma-ray bursts locally while seeding galaxies with r-process elements essential to rocky planets (including iodine and thorium/uranium).',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 197.45,
      decDeg: -23.381,
      distanceLightYears: 130000000,
      sceneHorizonRadius: 655,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 12, // Each neutron star is only ~11–12 km radius!
      equatorialRadiusKm: 12,
      diameterKm: 24,
      massKg: 5.45e30, // Total binary mass = 2.74 M_sun
      earthMassRatio: 913000,
      volumeKm3: 7238,
      densityGcm3: 4e14, // Nuclear density!
      surfaceGravityMs2: 2e12,
      escapeVelocityKms: 180000,
      siderealRotationHours: 0.0002,
      solarDayHours: null,
      axialTiltDeg: 25,
      meanOrbitalSpeedKms: 100000, // ~0.33 c just before merger!
      siderealOrbitDays: 0,
      semiMajorAxisAu: null,
      semiMajorAxisKm: 1.23e21,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0,
      orbitalInclinationDeg: 28,
      temperatureK: {
        min: 3500,
        mean: 1e10,
        max: 5e11,
        measurementType: { tr: 'Çarpışma anında ~10¹¹ K / Genişleyen altın-lantanit kilonova kabuğu ~5.000 K', en: 'Merger fireball ~10¹¹ K / Expanding lanthanide kilonova ~5,000 K' },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: true,
      magneticField: {
        tr: 'Çarpışma esnasında Kelvin-Helmholtz kararsızlığıyla ~10¹² Tesla (magnetar düzeyi) güce yükselen manyetik alan.',
        en: 'Amplified via Kelvin–Helmholtz instabilities during merger to ~10¹² Tesla magnetar strengths.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'Işık hızının %10–30’uyla genişleyen radyoaktif r-süreci ağır element bulutu (altın, platin, stronsiyum, lantanitler).',
        en: 'Radioactive r-process ejecta expanding at 0.1–0.3 c, glowing first blue then infrared gold-red from freshly forged heavy elements.',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'Sr, Zr (Hafif r-süreci)', name: { tr: 'Mavi Kutup Kilonova Püskürmesi', en: 'Blue Polar Ejecta (Strontium)' }, percentage: 45, color: '#38bdf8' },
        { formula: 'Au, Pt, U, Lantanitler', name: { tr: 'Altın, Platin ve Ağır Elementler', en: 'Gold, Platinum & Lanthanides' }, percentage: 55, color: '#fbbf24' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'LIGO/Virgo kütleçekim dalgası sinyali (100 saniyelik “chirp”) ve VLT X-shooter kilonova tayfı ile doğrudan doğrulanmıştır.',
        en: 'Verified directly via LIGO’s 100-second gravitational-wave inspiral chirp and VLT spectroscopy of freshly synthesized strontium/lanthanides.',
      },
      layers: [
        {
          id: 'gw-ripples',
          name: { tr: 'Yayılan Uzay-Zaman Kütleçekim Dalgaları (h₊, hₓ)', en: 'Propagating Spacetime Gravitational Waves' },
          depthOrThicknessKm: 'Işık hızında (c) yayılan uzay-zaman gerinim halkaları',
          temperatureRangeK: 'Genel Görelilik dört kutuplu (quadrupole) dalgaları',
          composition: { tr: 'Albert Einstein’ın 1916’da öngördüğü, LIGO’nun 10⁻¹⁸ m hassasiyetle ölçtüğü uzay-zaman dalgaları', en: 'Quadrupole ripples in spacetime metric predicted by Einstein (1916) and detected by LIGO' },
          color: '#38bdf8',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'gw-kilonova',
          name: { tr: 'Altın-Kızıl Kilonova Kabuğu ve Gama Jeti', en: 'Golden Kilonova Ejecta & Short GRB Jet' },
          depthOrThicknessKm: '~16.000 Dünya kütlesinde ağır metal sentezi!',
          temperatureRangeK: '3.500 K – 10.000 K',
          composition: { tr: 'Tek bir çarpışmada Dünya’nın birkaç katı kütlede saf altın ve platin üretimi', en: 'Several Earth-masses of pure gold and platinum forged in a single collision' },
          color: '#fbbf24',
          outerRadiusRatio: 0.58,
        },
        {
          id: 'gw-cores',
          name: { tr: 'Çarpışan İkili Nötron Yıldızı -> Kara Delik', en: 'Inspiraling Binary Neutron Stars -> Remnant' },
          depthOrThicknessKm: '2 × 24 km çaplı nötron yıldızı',
          temperatureRangeK: '~10¹¹ K',
          composition: { tr: 'Birleşerek hiper-kütleli nötron yıldızına ve milisaniyeler içinde kara deliğe çöken çekirdekler', en: 'Two city-sized stars merging into a hypermassive remnant and stellar-mass black hole' },
          color: '#e0f2fe',
          outerRadiusRatio: 0.22,
        },
      ],
    },
    missions: [
      {
        name: 'LIGO, Virgo, Fermi, Hubble, Chandra & Spitzer',
        agency: 'NSF / EGO / NASA / ESA (2017 Nobel Fizik Ödülü)',
        launchYear: 2015,
        status: 'active',
        summary: {
          tr: 'Kütleçekim dalgaları ve ışığın aynı kozmik olaydan birlikte yakalandığı tarihteki ilk çoklu-haberci (multi-messenger) gözlem.',
          en: 'First cosmic event ever observed in both gravitational waves and electromagnetic light across the entire spectrum.',
        },
      },
    ],
    facts: [
      {
        tr: 'Tek bir nötron yıldızı çarpışması (GW170817), Dünya gezegeninin toplam kütlesinin 3 ila 5 katı kadar SAF ALTIN üreterek uzaya savurmuştur!',
        en: 'A single neutron-star collision like GW170817 synthesizes and ejects an estimated 3 to 5 EARTH MASSES of pure gold!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: 'Birbirinin etrafında hızla dönen iki nötron yıldızı, dışa yayılan 3B uzay-zaman kütleçekim dalgaları, altın kilonova kabuğu ve gama ışını konileri simülasyonu.',
        en: '3D visualization of orbiting binary neutron stars radiating spiral spacetime gravitational waves, golden kilonova shell, and polar GRB jets.',
      },
      sourceCredit: 'COSMOS Gravitational-Wave & Kilonova Shader + NASA Spitzer Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#38bdf8',
      secondaryColor: '#fbbf24',
      orbitLineColor: '#38bdf8',
      roughness: 0.2,
      metalness: 0.0,
      educationalRadius: 8.0,
    },
    sources: [
      {
        provider: 'LIGO / Virgo & ~70 Observatories (ApJL 2017)',
        title: 'Multi-messenger Observations of a Binary Neutron Star Merger (GW170817)',
        url: 'https://images.nasa.gov/details/PIA21910',
        referenceDate: '2017-10',
      },
    ],
  },

  // =========================================================================
  // 6. GRAVITATIONAL LENSING & QUASAR (EINSTEIN RING / SMACS 0723)
  // =========================================================================
  {
    id: 'quasar-lensing',
    parentId: null,
    category: 'cosmology',
    subClass: 'gravitational-lens',
    orderFromSun: 145,
    names: {
      tr: 'Kütleçekimsel Merceklenme & Einstein Halkası (Uzay-Zaman Büyüteci)',
      en: 'Gravitational Lensing & Einstein Ring (Cosmic Magnifying Glass)',
    },
    searchAliases: [
      'einstein halkasi',
      'einstein ring',
      'kutlecekimsel merceklenme',
      'gravitational lensing',
      'smacs 0723',
      'kuasar',
      'quasar',
      'karanlik madde',
    ],
    classificationLabel: {
      tr: 'Genel Görelilik Uzay-Zaman Merceği & Uzak Kuasar (~4,6 – 13 Milyar Iy)',
      en: 'General Relativistic Galaxy-Cluster Lens & Quasar (~4.6+ Billion ly)',
    },
    tagline: {
      tr: 'Ön plandaki dev galaksi kümesinin uzay-zamanı bükerek arkasındaki 13 milyar yıllık bebek galaksileri ve kuasarları dev yaylar halinde büyüttüğü doğal teleskop!',
      en: 'Massive galaxy cluster warping spacetime into a natural cosmic telescope that bends distant galaxies into glowing Einstein Rings!',
    },
    overview: {
      tr: 'Einstein’ın Genel Görelilik Kuramı’na göre büyük kütleler (ve karanlık madde!) uzay-zamanı öylesine büker ki arkasından geçen uzak kuasarların ve erken evren galaksilerinin ışığı dev bir mercekten geçiyormuş gibi kavisli “Einstein Halkaları”na dönüşür ve parlaklığı 10–100 kat artar. JWST’nin ilk derin alan görüntüsü (SMACS 0723) bu doğal uzay-zaman büyüteci sayesinde 13,1 milyar yıl önceki galaksileri ortaya çıkarmıştır.',
      en: 'Predicted by Einstein’s General Relativity, massive foreground galaxy clusters and their dark-matter halos bend passing light from far more distant quasars and infant galaxies into luminous concentric Einstein Rings and arcs, magnifying them 10–100×.',
    },
    habitabilityAssessment: {
      tr: 'Kozmolojik ölçekte karanlık madde dağılımını ve erken evreni haritalamamızı sağlayan doğanın dev teleskobudur.',
      en: 'Cosmological phenomenon enabling astronomers to weigh dark matter and peer back to Cosmic Dawn.',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 110.83,
      decDeg: -73.45,
      distanceLightYears: 4600000000, // 4.6 billion light-years lens cluster!
      sceneHorizonRadius: 745,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 9.5e18, // ~1 million ly cluster core
      equatorialRadiusKm: 9.5e18,
      diameterKm: 1.9e19,
      massKg: 1.6e45, // ~800 trillion solar masses!
      earthMassRatio: 2.7e20,
      volumeKm3: 3.6e57,
      densityGcm3: 0,
      surfaceGravityMs2: 0,
      escapeVelocityKms: 2200,
      siderealRotationHours: 0,
      solarDayHours: null,
      axialTiltDeg: 0,
      meanOrbitalSpeedKms: 1200,
      siderealOrbitDays: 0,
      semiMajorAxisAu: null,
      semiMajorAxisKm: 4.35e22,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0,
      orbitalInclinationDeg: 0,
      temperatureK: {
        min: 3,
        mean: 8e7,
        max: 1e12,
        measurementType: { tr: 'Küme içi X-ışını gazı ~80 milyon K / Arka plan Kuasar çekirdeği ~10¹² K', en: 'Intracluster X-ray gas ~80 MK / Lensed Quasar core ~10¹² K' },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: true,
      magneticField: {
        tr: 'Galaksi kümesi boyunca mikrogauss ölçeğinde küme içi plazma manyetik alanı.',
        en: 'Microgauss intracluster magnetic fields permeating hot X-ray gas.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'Kütlenin ~%85’i görünmez Karanlık Madde, ~%12’si 80 milyon K sıcaklığında X-ışını plazması, ~%3’ü ise galaksilerdeki yıldızlardır!',
        en: 'Mass budget: ~85% invisible Dark Matter, ~12% superheated X-ray intracluster plasma, and ~3% stars inside galaxies!',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'Karanlık Madde', name: { tr: 'Karanlık Madde Merceği (kütlece)', en: 'Dark Matter Lensing Halo' }, percentage: 85, color: '#818cf8' },
        { formula: 'ICM X-Işını Gazı', name: { tr: 'Sıcak Küme İçi Plazma', en: 'Hot Intracluster Plasma' }, percentage: 12, color: '#38bdf8' },
        { formula: 'Galaksiler', name: { tr: 'Küme Eliptik Galaksileri', en: 'Cluster Member Galaxies' }, percentage: 3, color: '#fde68a' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'Hubble, JWST (SMACS 0723) ve Euclid kütleçekimsel merceklenme denklemleriyle doğrudan ölçülmüştür.',
        en: 'Directly observed across hundreds of strong galaxy-cluster lenses by Hubble, JWST, and ESA Euclid.',
      },
      layers: [
        {
          id: 'lens-arcs',
          name: { tr: 'Bükülmüş Einstein Halkaları ve Kızıl Yaylar', en: 'Lensed Einstein Rings & High-Redshift Arcs' },
          depthOrThicknessKm: '9 – 13,1 milyar ışık yılı arkadaki kaynakların görüntüsü',
          temperatureRangeK: 'Kırmızıya kaymış (z > 7) erken evren ışığı',
          composition: { tr: 'Aynı uzak galaksi veya kuasarın çoklu bükülmüş görüntüleri', en: 'Multiple stretched, magnified images of the same background quasar/galaxies' },
          color: '#fb923c',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'lens-cluster',
          name: { tr: 'Ön Plan Mercek Galaksi Kümesi & Karanlık Madde', en: 'Foreground Lensing Galaxy Cluster & Dark Matter' },
          depthOrThicknessKm: '~4,6 milyar ışık yılı uzaklıkta kütle merkezi',
          temperatureRangeK: '~80.000.000 K X-ışını halesi',
          composition: { tr: 'Uzay-zaman çukurunu oluşturan yüzlerce eliptik galaksi ve karanlık madde', en: 'Hundreds of golden elliptical galaxies embedded in a massive dark-matter potential well' },
          color: '#fde68a',
          outerRadiusRatio: 0.45,
        },
      ],
    },
    missions: [
      {
        name: 'JWST First Deep Field, Hubble & ESA Euclid',
        agency: 'NASA / ESA / CSA',
        launchYear: 2022,
        status: 'active',
        summary: {
          tr: 'JWST ve 2023’te fırlatılan Euclid uzay teleskobu merceklenme yaylarıyla karanlık maddenin 3B haritasını çıkarıyor.',
          en: 'JWST and ESA’s Euclid space telescope map dark matter across cosmic time using strong and weak gravitational lensing.',
        },
      },
    ],
    facts: [
      {
        tr: 'Kütleçekimsel merceklenme sayesinde aynı süpernova patlamasının ışığı farklı uzunluktaki bükülmüş uzay-zaman yollarından geçerek Dünya’ya aylar veya yıllar arayla BİRDEN FAZLA KEZ ulaşabilir (Refsdal Süpernovası)!',
        en: 'Because lensed light rays take paths of different lengths around a cluster, astronomers have actually watched the EXACT SAME supernova explode multiple times months apart (Supernova Refsdal)!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: 'Altın mercek galaksi kümesi, karanlık madde halesi ve etrafında bükülmüş kehribar/safir Einstein halkası yayları 3B GLSL modeli.',
        en: '3D visualization of a golden foreground galaxy cluster warping distant quasar/galaxy light into glowing Einstein Ring arcs.',
      },
      sourceCredit: 'COSMOS Gravitational Lensing Shader + NASA/ESA Hubble Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#fb923c',
      secondaryColor: '#fde68a',
      orbitLineColor: '#f59e0b',
      roughness: 0.3,
      metalness: 0.0,
      educationalRadius: 8.6,
    },
    sources: [
      {
        provider: 'NASA / ESA / CSA Hubble & JWST',
        title: 'Gravitational Lensing & Einstein Rings (SDSS J1038 / SMACS 0723)',
        url: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000791',
        referenceDate: '2023-07',
      },
    ],
  },

  // =========================================================================
  // 7. INTERACTING / MERGING GALAXIES: ANTENNAE GALAXIES (NGC 4038 / 4039)
  // =========================================================================
  {
    id: 'antennae-galaxies',
    parentId: null,
    category: 'galaxy',
    subClass: 'interacting-galaxies',
    orderFromSun: 205,
    names: {
      tr: 'Çarpışan Anten Galaksileri (NGC 4038/4039 — Galaksi Birleşmesi)',
      en: 'Antennae Galaxies (NGC 4038/4039 — Colliding Galaxies)',
    },
    searchAliases: ['ngc 4038', 'antennae', 'anten galaksileri', 'carpisan galaksiler', 'colliding galaxies', 'galaksi birlesmesi'],
    classificationLabel: {
      tr: 'Çarpışan Çift Sarmal Galaksi & Yıldız Patlaması (~45 Mly)',
      en: 'Interacting Starburst Galaxy Pair (~45 Million ly)',
    },
    tagline: {
      tr: 'Samanyolu ve Andromeda’nın 4,5 milyar yıl sonraki geleceğini bugünden gösteren, 100.000 ışık yıllık gelgit kuyruklu çarpışan iki galaksi!',
      en: 'Preview of our Milky Way–Andromeda future: two spiral galaxies locked in collision, flinging out sweeping tidal tails and triggering billions of newborn stars!',
    },
    overview: {
      tr: 'Karga (Corvus) takımyıldızında ~45 milyon ışık yılı uzaklıktaki Anten Galaksileri, yaklaşık 600 milyon yıl önce birbirinin içinden geçmeye başlayan iki sarmal galaksidir. Galaksiler çarpıştığında yıldızlar aralarındaki muazzam boşluk nedeniyle neredeyse hiç kafa kafaya çarpışmaz; ancak dev gaz bulutları çarpışıp sıkışarak milyarlarca parlak mavi-pembe genç yıldız kümesinin (starburst) aynı anda doğmasını tetikler!',
      en: '45 million light-years away in Corvus, NGC 4038 and NGC 4039 are two spiral galaxies merging over hundreds of millions of years. While individual stars rarely collide, crashing molecular gas clouds ignite furious “starburst” nurseries while gravity flings out sweeping 100,000-ly tidal tails.',
    },
    habitabilityAssessment: {
      tr: 'Yoğun yıldız oluşum bölgelerinde yüksek süpernova oranı görülürken, mevcut güneş benzeri sistemlerin büyük bölümü çarpışmadan zarar görmeden yeni birleşik galakside yoluna devam eder.',
      en: 'Most existing planetary systems survive galactic mergers unscathed due to vast interstellar distances, even as giant gas clouds trigger intense starbursts.',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 180.47,
      decDeg: -18.87,
      distanceLightYears: 45000000,
      sceneHorizonRadius: 710,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 2.3e18, // ~250,000 ly span including tidal tails!
      equatorialRadiusKm: 2.3e18,
      diameterKm: 4.7e18,
      massKg: 1.2e42,
      earthMassRatio: 2.0e17,
      volumeKm3: 5.0e55,
      densityGcm3: 0,
      surfaceGravityMs2: 0,
      escapeVelocityKms: 480,
      siderealRotationHours: 0,
      solarDayHours: null,
      axialTiltDeg: 35,
      meanOrbitalSpeedKms: 350,
      siderealOrbitDays: 0,
      semiMajorAxisAu: null,
      semiMajorAxisKm: 4.25e20,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0,
      orbitalInclinationDeg: 0,
      temperatureK: {
        min: 15,
        mean: 12000,
        max: 45000,
        measurementType: { tr: 'Pembe-mavi yıldız patlaması süper kümeleri 10.000 – 45.000 K', en: 'Super-star-cluster nurseries 10,000 – 45,000 K' },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: false,
      magneticField: {
        tr: 'Çarpışma köprüsü boyunca sıkışarak güçlenen galaksiler arası manyetik alan.',
        en: 'Shock-amplified magnetic fields threading the overlap starburst bridge.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'Çarpışan milyarlarca Güneş kütleli moleküler hidrojen bulutları ve süper yıldız kümeleri.',
        en: 'Billions of solar masses of colliding molecular hydrogen clouds spawning super star clusters.',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'Altın Çekirdekler', name: { tr: 'İki Orijinal Galaksi Çekirdeği', en: 'Dual Progenitor Galactic Cores' }, percentage: 50, color: '#fde68a' },
        { formula: 'Pembe H II Patlaması', name: { tr: 'Çarpışma Yıldız Doğumevleri', en: 'Shocked Starburst Knots' }, percentage: 30, color: '#f472b6' },
        { formula: 'Gelgit Kuyrukları', name: { tr: 'Savrulan Mavi Yıldız Kuyrukları', en: 'Sweeping Tidal Antennae Tails' }, percentage: 20, color: '#60a5fa' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'Hubble, ALMA ve Chandra çoklu dalga boyu gözlemleri + Toomre & Toomre (1972) N-cisim kütleçekim simülasyonu.',
        en: 'Iconic textbook confirmation of Toomre & Toomre tidal galaxy-merger physics.',
      },
      layers: [
        {
          id: 'ant-tails',
          name: { tr: 'Çift Kütleçekimsel Gelgit Kuyruğu (~350.000 Iy)', en: 'Twin Gravitational Tidal Tails' },
          depthOrThicknessKm: '~350.000 ışık yılı uçtan uca',
          temperatureRangeK: 'Savrulan mavi yıldız akıntıları',
          composition: { tr: 'Böcek antenine benzeyen iki dev kavisli yıldız ve gaz kolu', en: 'Sweeping insect-antenna-like streams of tidally stripped stars and gas' },
          color: '#60a5fa',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'ant-cores',
          name: { tr: 'Birleşen Çift Çekirdek & Süper Yıldız Kümeleri', en: 'Merging Dual Nuclei & Starburst Overlap' },
          depthOrThicknessKm: '~30.000 ışık yılı merkez bölge',
          temperatureRangeK: 'Genç küresel küme öncülleri',
          composition: { tr: '400 milyon yıl içinde tek bir dev eliptik galakside kaynaşacak iki çekirdek', en: 'Two golden cores coalescing into a single elliptical galaxy within ~400 Myr' },
          color: '#f472b6',
          outerRadiusRatio: 0.45,
        },
      ],
    },
    missions: [
      {
        name: 'Hubble, ALMA, Chandra & JWST',
        agency: 'NASA / ESA / ESO',
        launchYear: 1997,
        status: 'active',
        summary: {
          tr: 'Hubble ve JWST çarpışma bölgesinde yeni doğmakta olan binlerce genç küresel yıldız kümesini görüntüledi.',
          en: 'Hubble and JWST resolved thousands of newborn super star clusters—infant globular clusters born in the crash.',
        },
      },
    ],
    facts: [
      {
        tr: 'Galaksiler çarpışırken yıldızların neden birbirine çarpmadığını anlamak kolaydır: Güneş bir greyfurt büyüklüğünde küçültülseydi, en yakın yıldız Proxima Centauri 4.000 kilometre uzakta başka bir greyfurt olurdu!',
        en: 'Why don’t stars crash head-on when galaxies collide? If the Sun were shrunk to a grapefruit, the nearest star would be another grapefruit 4,000 km away!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: 'İki altın galaksi çekirdeği, çarpışma bölgesindeki pembe yıldız patlaması düğümleri ve iki yana savrulan uzun mavi gelgit kuyrukları 3B modeli.',
        en: '3D dual-core galaxy collision particle model with magenta starburst bridge and sweeping tidal antennae.',
      },
      sourceCredit: 'COSMOS Tidal Merger Engine + NASA/ESA Hubble Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#f472b6',
      secondaryColor: '#60a5fa',
      orbitLineColor: '#ec4899',
      roughness: 0.3,
      metalness: 0.0,
      educationalRadius: 10.5,
    },
    sources: [
      {
        provider: 'NASA / ESA Hubble',
        title: 'Antennae Galaxies (NGC 4038 / NGC 4039) Starburst Merger',
        url: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001327',
        referenceDate: '2024-05',
      },
    ],
  },

  // =========================================================================
  // 8. THE COSMIC WEB (LANIAKEA) & COSMIC MICROWAVE BACKGROUND (BIG BANG)
  // =========================================================================
  {
    id: 'cosmic-web',
    parentId: null,
    category: 'cosmology',
    subClass: 'cosmic-web-cmb',
    orderFromSun: 300,
    names: {
      tr: 'Kozmik Ağ (Laniakea) & Büyük Patlama Arka Plan Işıması (CMB)',
      en: 'The Cosmic Web & Cosmic Microwave Background (Observable Universe)',
    },
    searchAliases: [
      'kozmik ag',
      'cosmic web',
      'laniakea',
      'cmb',
      'buyuk patlama',
      'big bang',
      'evren',
      'karanlik enerji',
      'dark energy',
      'planck',
    ],
    classificationLabel: {
      tr: 'Gözlemlenebilir Evrenin En Büyük Yapısı & İlk Işık (~13,8 Milyar Yıl)',
      en: 'Large-Scale Structure of the Universe & Relic Big Bang Radiation',
    },
    tagline: {
      tr: 'Milyarlarca galaksinin karanlık madde iplikçikleri boyunca sinir ağı gibi dizildiği Kozmik Ağ ve en dışta Büyük Patlama’dan kalan 2,725 Kelvinlik ilk ışık!',
      en: 'Billions of galaxies woven along dark-matter filaments around vast Cosmic Voids, framed by the 2.725 K Big Bang afterglow!',
    },
    overview: {
      tr: 'İnsanlığın evren hakkında ulaştığı en büyük ölçekli bilgi şudur: yüz milyarlarca galaksi uzaya rastgele serpilmemiştir! Karanlık maddenin kütleçekimi galaksi kümelerini yüzlerce milyon ışık yılı uzunluğunda parlak “İplikçikler” (Filaments) ve düğümler (Laniakea Süperkümesi gibi) halinde örerken, aralarında dev “Kozmik Boşluklar” (Voids) bırakır. En dış ufukta ise Büyük Patlama’dan 380.000 yıl sonra evren şeffaflaştığında yayılan “Kozmik Mikrodalga Arka Plan Işıması” (CMB) tüm gökyüzünü sarar.',
      en: 'At the grandest scale (~93 billion light-years across), hundreds of billions of galaxies trace a vast neural-like “Cosmic Web” of dark-matter filaments, supercluster nodes (such as our home Laniakea Supercluster), and immense empty Cosmic Voids—bounded in lookback time by the 2.725 K Cosmic Microwave Background emitted 380,000 years after the Big Bang.',
    },
    habitabilityAssessment: {
      tr: 'İçinde Samanyolu, Güneş Sistemi ve bildiğimiz tüm fiziksel gerçekliği barındıran gözlemlenebilir evren bütünüdür (%68,3 Karanlık Enerji, %26,8 Karanlık Madde, %4,9 Normal Atomik Madde).',
      en: 'Encompasses all known galaxies, stars, planets, and life; cosmic energy budget comprises ~68.3% Dark Energy, ~26.8% Dark Matter, and just ~4.9% ordinary atomic matter!',
    },
    orbital: {
      kind: 'deep-sky-j2000',
      raDeg: 192.86, // North Galactic Pole cosmological window
      decDeg: 27.13,
      distanceLightYears: 13787000000, // 13.787 billion years lookback (ΛCDM Planck 2018)!
      sceneHorizonRadius: 790,
      epoch: JPL_EPOCH,
      coordinateFrame: ICRS_FRAME,
    },
    physical: {
      meanRadiusKm: 4.4e23, // ~46.5 billion light-years comoving radius!
      equatorialRadiusKm: 4.4e23,
      diameterKm: 8.8e23, // ~93 billion light-years comoving diameter!
      massKg: 1.5e53, // Ordinary baryonic mass of Observable Universe
      earthMassRatio: 2.5e28,
      volumeKm3: 3.5e71,
      densityGcm3: 9.9e-30, // Critical density of the Universe!
      surfaceGravityMs2: 0,
      escapeVelocityKms: 299792.458,
      siderealRotationHours: 0,
      solarDayHours: null,
      axialTiltDeg: 0,
      meanOrbitalSpeedKms: 67.4, // Hubble constant 67.4 km/s/Mpc (Planck)!
      siderealOrbitDays: 0,
      semiMajorAxisAu: null,
      semiMajorAxisKm: 1.304e23,
      perihelionKm: null,
      aphelionKm: null,
      orbitalEccentricity: 0,
      orbitalInclinationDeg: 0,
      temperatureK: {
        min: 2.725,
        mean: 2.72548,
        max: 3000,
        measurementType: {
          tr: 'Günümüz CMB sıcaklığı 2,72548 K (yayıldığı z≈1100 anında ~3.000 K idi!)',
          en: 'Present CMB blackbody 2.72548 K (redshifted from ~3,000 K at recombination z ≈ 1,100)',
        },
      },
      knownMoonsCount: null,
      knownMoonsUpdated: null,
      hasRingSystem: false,
      magneticField: {
        tr: 'Kozmik boşluklarda <10⁻¹⁶ Gauss ilksel manyetik alan sınırları araştırılmaktadır.',
        en: 'Primordial intergalactic magnetic fields (<10⁻¹⁶ Gauss) probed across cosmic voids.',
      },
    },
    atmosphere: {
      hasSubstantialAtmosphere: true,
      summary: {
        tr: 'Planck 2018 ΛCDM kozmolojik enerji dağılımı: görebildiğimiz tüm yıldızlar, gezegenler ve bulutsular evrenin yalnızca %4,9’udur!',
        en: 'Planck ΛCDM cosmic energy inventory: every star, planet, and nebula we can see accounts for just 4.9% of the Universe!',
      },
      surfacePressureBar: null,
      scaleHeightKm: null,
      components: [
        { formula: 'Λ (Karanlık Enerji)', name: { tr: 'Karanlık Enerji (İvmeli Genişleme)', en: 'Dark Energy (Accelerating Expansion)' }, percentage: 68.3, color: '#8b5cf6' },
        { formula: 'CDM (Karanlık Madde)', name: { tr: 'Soğuk Karanlık Madde İskeleti', en: 'Cold Dark Matter Scaffolding' }, percentage: 26.8, color: '#3b82f6' },
        { formula: 'Atomlar (H, He...)', name: { tr: 'Normal Madde (Yıldızlar, Gaz, Biz!)', en: 'Ordinary Baryonic Matter (Stars, Gas, Us!)' }, percentage: 4.9, color: '#fbbf24' },
      ],
    },
    internalStructure: {
      isTheoreticalModel: false,
      modelNote: {
        tr: 'ESA Planck CMB haritası, SDSS, DESI (2024 3B galaksi haritası) ve Euclid kozmoloji gözlemlerine dayanır.',
        en: 'Mapped across millions of galaxies by SDSS, DESI (2024 3D map), ESA Planck, and Euclid.',
      },
      layers: [
        {
          id: 'cw-cmb',
          name: { tr: 'Kozmik Mikrodalga Arka Plan Yüzeyi (CMB, t = 380.000 Yıl)', en: 'Cosmic Microwave Background Surface (z ≈ 1,100)' },
          depthOrThicknessKm: '13,8 milyar yıllık geri-bakış ufku (46,5 milyar Iy eş-hareketli yarıçap)',
          temperatureRangeK: '2,72548 K ± 0,0001 K mikro dalgalanmalar',
          composition: { tr: 'Bugünkü galaksi kümelerinin tohumları olan yüz binde birlik yoğunluk dalgalanmaları', en: '1-part-in-100,000 primordial density fluctuations that seeded all galaxies' },
          color: '#38bdf8',
          outerRadiusRatio: 1.0,
        },
        {
          id: 'cw-filaments',
          name: { tr: 'Karanlık Madde İplikçikleri ve Kozmik Boşluklar', en: 'Dark-Matter Filaments & Cosmic Voids' },
          depthOrThicknessKm: '100 – 500 milyon ışık yılı ölçekli ağ',
          temperatureRangeK: 'WHIM iplikçik gazı 10⁵ – 10⁷ K',
          composition: { tr: 'Galaksi süperkümelerini birbirine bağlayan kozmik köprüler', en: 'Luminous supercluster bridges bounding vast underdense Cosmic Voids' },
          color: '#a78bfa',
          outerRadiusRatio: 0.72,
        },
        {
          id: 'cw-laniakea',
          name: { tr: 'Laniakea Süperkümesi (Bizim Kozmik Mahallemiz)', en: 'Laniakea Supercluster (Our Home Node)' },
          depthOrThicknessKm: '~520 milyon ışık yılı çap (~100.000 dev galaksi!)',
          temperatureRangeK: 'Yerel Grup ve Samanyolu bu ağın bir ucunda yer alır',
          composition: { tr: 'Samanyolu dahil ~100.000 galaksinin Büyük Çekici’ye (Great Attractor) doğru aktığı süperküme', en: '~100,000 galaxies—including our Milky Way—flowing gravitationally toward the Great Attractor' },
          color: '#fbbf24',
          outerRadiusRatio: 0.34,
        },
      ],
    },
    missions: [
      {
        name: 'COBE, WMAP & ESA Planck Space Observatory',
        agency: 'NASA / ESA (2006 & 2019 Nobel Fizik Ödülleri)',
        launchYear: 2009,
        status: 'completed',
        summary: {
          tr: 'Büyük Patlama’dan kalan ilk ışığın tüm gökyüzü sıcaklık haritasını çıkararak evrenin yaşını 13,787 milyar yıl olarak ölçtü.',
          en: 'Mapped the Big Bang’s relic radiation across the sky, pinning down the Universe’s age at 13.787 billion years.',
        },
      },
      {
        name: 'DESI, ESA Euclid & Vera Rubin Observatory',
        agency: 'DOE / ESA / NSF',
        launchYear: 2023,
        status: 'active',
        summary: {
          tr: 'On milyonlarca galaksinin 3B konumunu ölçerek Kozmik Ağ’ın ve Karanlık Enerji’nin zaman içindeki evrimini haritalıyor.',
          en: 'Constructing the largest-ever 3D map of tens of millions of galaxies across the Cosmic Web.',
        },
      },
    ],
    facts: [
      {
        tr: 'Evren 13,8 milyar yaşında olmasına rağmen uzayın kendisinin genişlemesi nedeniyle gözlemlenebilir evrenin bugünkü çapı 27,6 değil, yaklaşık 93 MİLYAR ışık yılıdır!',
        en: 'Although the Universe is 13.8 billion years old, ongoing expansion of space stretches the present diameter of the observable universe to ~93 BILLION light-years!',
      },
    ],
    textures: {
      nature: 'procedural-shader',
      natureNote: {
        tr: '3B karanlık madde/galaksi iplikçik ağı (düğümler, köprüler ve kozmik boşluklar) + dışta yarı saydam Planck CMB anizotropi kabuğu temsili modeli.',
        en: '3D filamentary Cosmic Web of supercluster nodes and voids enclosed within a translucent Planck CMB horizon shell.',
      },
      sourceCredit: 'COSMOS 3D Large-Scale Structure Visualizer + NASA/ESA Planck Archive',
      license: 'MIT / NASA Public Domain',
    },
    visual: {
      baseColor: '#a78bfa',
      secondaryColor: '#fbbf24',
      orbitLineColor: '#8b5cf6',
      roughness: 0.3,
      metalness: 0.0,
      educationalRadius: 12.5,
    },
    sources: [
      {
        provider: 'ESA Planck Collaboration (2018/2020) & Nature (Tully et al. 2014)',
        title: 'Planck Cosmological Parameters & The Laniakea Supercluster of Galaxies',
        url: 'https://images.nasa.gov/details/PIA17449',
        referenceDate: '2024-04',
      },
    ],
  },
];
