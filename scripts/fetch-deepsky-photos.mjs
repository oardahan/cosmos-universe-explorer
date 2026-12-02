import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'photos', 'deepsky');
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

// key -> list of search queries (one photo per query, deduplicated by nasaId)
const SPECS = {
  'sgr-a-star': ['Sagittarius A* black hole Event Horizon Telescope', 'Sagittarius A* Chandra'],
  m87: ['M87 black hole Event Horizon Telescope', 'M87 jet Hubble'],
  'cygnus-x1': ['Cygnus X-1', 'Cygnus X-1 black hole illustration'],
  pleiades: ['Pleiades star cluster', 'Pleiades Spitzer'],
  'omega-centauri': ['Omega Centauri Hubble', 'Omega Centauri globular cluster'],
  m13: ['M13 Hercules globular cluster', 'Hubble M13'],
  'orion-nebula': ['Orion Nebula Hubble mosaic', 'Orion Nebula Webb'],
  'crab-nebula': ['Crab Nebula Hubble mosaic', 'Crab Nebula Chandra'],
  'eagle-nebula': ['Pillars of Creation Webb', 'Pillars of Creation Hubble'],
  'carina-nebula': ['Cosmic Cliffs Carina Webb', 'Carina Nebula Hubble'],
  'ring-nebula': ['Ring Nebula Webb', 'Ring Nebula Hubble'],
  andromeda: ['Andromeda galaxy M31', 'Andromeda galaxy Hubble panorama'],
  lmc: ['Large Magellanic Cloud', 'Tarantula Nebula Webb'],
  halley: ['Comet Halley 1986', 'Halley comet Giotto nucleus'],
  encke: ['Comet Encke', 'Comet Encke STEREO'],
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
        imageUrl: `/assets/photos/deepsky/${file}`,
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

fs.writeFileSync(path.join(DATA_DIR, 'deepsky-photos.json'), JSON.stringify(catalog, null, 2));
fs.writeFileSync(
  path.join(ROOT, 'src', 'data', 'deepSkyPhotos.json'),
  JSON.stringify(catalog, null, 2)
);
console.log('done');
