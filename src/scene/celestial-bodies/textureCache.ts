import * as THREE from 'three';
import { useEffect, useState } from 'react';

const loader = new THREE.TextureLoader();
const textureCache = new Map<string, THREE.Texture>();
const pendingLoads = new Map<string, Promise<THREE.Texture>>();

export function createSolidFallbackTexture(hexColor = '#8892b0'): THREE.DataTexture {
  const color = new THREE.Color(hexColor);
  const data = new Uint8Array([
    Math.round(color.r * 255),
    Math.round(color.g * 255),
    Math.round(color.b * 255),
    255,
  ]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function loadPlanetTexture(
  url: string | undefined,
  options: { srgb?: boolean; fallbackHex?: string; maxAnisotropy?: number } = {}
): Promise<THREE.Texture> {
  const { srgb = true, fallbackHex = '#8892b0', maxAnisotropy = 8 } = options;

  if (!url) {
    return Promise.resolve(createSolidFallbackTexture(fallbackHex));
  }

  // Respect Vite base URL when deployed in subdirectories
  const baseUrl = import.meta.env.BASE_URL || '/';
  const resolvedUrl =
    url.startsWith('/') && baseUrl !== '/'
      ? `${baseUrl.replace(/\/$/, '')}${url}`
      : url;

  const existing = textureCache.get(resolvedUrl);
  if (existing) {
    return Promise.resolve(existing);
  }

  const inflight = pendingLoads.get(resolvedUrl);
  if (inflight) {
    return inflight;
  }

  const promise = new Promise<THREE.Texture>((resolve) => {
    loader.load(
      resolvedUrl,
      (tex) => {
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.anisotropy = maxAnisotropy;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        textureCache.set(resolvedUrl, tex);
        pendingLoads.delete(resolvedUrl);
        resolve(tex);
      },
      undefined,
      () => {
        // Graceful resilient fallback when texture asset is missing or corrupted
        const fallback = createSolidFallbackTexture(fallbackHex);
        textureCache.set(resolvedUrl, fallback);
        pendingLoads.delete(resolvedUrl);
        resolve(fallback);
      }
    );
  });

  pendingLoads.set(resolvedUrl, promise);
  return promise;
}

export function usePlanetTexture(
  url: string | undefined,
  srgb = true,
  fallbackHex = '#8892b0'
): THREE.Texture {
  const [texture, setTexture] = useState<THREE.Texture>(() =>
    createSolidFallbackTexture(fallbackHex)
  );

  useEffect(() => {
    let mounted = true;
    void loadPlanetTexture(url, { srgb, fallbackHex }).then((loaded) => {
      if (mounted) {
        setTexture(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, [url, srgb, fallbackHex]);

  return texture;
}
