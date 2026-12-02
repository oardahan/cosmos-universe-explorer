import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'photos', 'discoveries');
const DATA_DIR = path.join(ROOT, 'public', 'data');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'COSMOSUniverseExplorer/1.0 (Educational Astronomy Visualization)';

async function nasaSearch(q) {
  const res = await fetch(
    `https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image`,
    { headers: { 'User-Agent': UA } }
  );
  if (!res.ok) throw new Error(`NASA API ${res.status}`);
  const json = await res.json();
  return (json?.collection?.items || [])
    .map((it) => {
      const d = it.data?.[0] || {};
      const href = it.links?.find((l) => l.render === 'image')?.href || it.links?.[0]?.href;
      return {
        nasaId: d.nasa_id,
        title: d.title || q,
        date: (d.date_created || '').slice(0, 10),
        center: d.center || 'NASA',
        href,
      };
    })
    .filter((x) => x.href && x.nasaId);
}

async function download(urls) {
  for (const u of urls) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA } });
      if (!r.ok) continue;
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length > 4000 && b[0] === 0xff && b[1] === 0xd8) return { b, u };
    } catch {
      // try next
    }
  }
  throw new Error('download failed');
}

const SPECS = {
  'voyager-heliosphere': [
    'Voyager heliosphere interstellar',
    'Voyager Golden Record',
  ],
  betelgeuse: [
    'Betelgeuse Hubble',
    'Betelgeuse supergiant star',
  ],
  'trappist-1': [
    'PIA21422 TRAPPIST-1',
    'PIA22094 TRAPPIST-1',
  ],
  'kilonova-gw170817': [
    'GW170817 neutron star merger',
    'kilonova Hubble neutron stars',
  ],
  'quasar-lensing': [
    'SMACS 0723 Webb deep field',
    'Einstein ring Hubble gravitational lens',
  ],
  'antennae-galaxies': [
    'Antennae galaxies Hubble NGC 4038',
    'colliding galaxies Hubble',
  ],
  'cosmic-web': [
    'Planck cosmic microwave background',
    'dark matter cosmic web simulation',
  ],
};

const catalog = {};
for (const [key, queries] of Object.entries(SPECS)) {
  catalog[key] = [];
  const used = new Set();
  for (const q of queries) {
    try {
      const results = await nasaSearch(q);
      const pick = results.find((r) => !used.has(r.nasaId));
      if (!pick) continue;
      const cands = pick.href.includes('~thumb')
        ? [pick.href.replace('~thumb', '~medium'), pick.href.replace('~thumb', '~large'), pick.href]
        : [pick.href];
      const { b } = await download(cands);
      used.add(pick.nasaId);
      const n = catalog[key].length + 1;
      const file = `${key}_${n}.jpg`;
      fs.writeFileSync(path.join(OUT_DIR, file), b);
      catalog[key].push({
        id: `${key}-photo-${n}`,
        nasaId: pick.nasaId,
        imageUrl: `/assets/photos/discoveries/${file}`,
        nasaTitle: pick.title,
        mission: pick.center,
        dateCreated: pick.date || 'NASA Archive',
        credit: 'NASA / ESA / CSA (images.nasa.gov)',
        sourceArchiveUrl: `https://images.nasa.gov/details/${encodeURIComponent(pick.nasaId)}`,
      });
      console.log(`[OK] ${key} <- "${q}" => ${pick.nasaId} | ${pick.title} (${(b.length / 1024).toFixed(0)} KB)`);
    } catch (e) {
      console.log(`[WARN] ${key} "${q}": ${e.message}`);
    }
  }
}

fs.writeFileSync(path.join(DATA_DIR, 'discoveries-photos.json'), JSON.stringify(catalog, null, 2));
fs.writeFileSync(
  path.join(ROOT, 'src', 'data', 'discoveriesPhotos.json'),
  JSON.stringify(catalog, null, 2)
);
console.log('Done fetching discovery photos!');
