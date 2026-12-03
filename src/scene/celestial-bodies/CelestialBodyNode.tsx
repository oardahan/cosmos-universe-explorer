import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { CelestialBodyData, Language, ScaleMode } from '@/data/types';
import { CELESTIAL_BODIES } from '@/data/solarSystemBodies';
import { computeAxialRotationRadians } from '@/simulation/orbits/keplerSolver';
import {
  computeBodyScenePosition,
  getBodyVisualRadiusUnits,
} from '@/simulation/scale/scaleEngine';
import { simulationClock } from '@/simulation/simulationClock';
import { usePlanetTexture } from './textureCache';
import {
  createSunSurfaceMaterial,
  SUN_CORONA_FRAGMENT_SHADER,
  SUN_CORONA_VERTEX_SHADER,
} from '@/scene/shaders/sunShader';
import {
  EARTH_CLOUDS_FRAGMENT_SHADER,
  EARTH_CLOUDS_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
} from '@/scene/shaders/earthShader';
import { createAtmosphereMaterial } from '@/scene/shaders/atmosphereShader';
import {
  PLANETARY_RING_FRAGMENT_SHADER,
  PLANETARY_RING_VERTEX_SHADER,
} from '@/scene/shaders/planetaryRingShader';
import { createPlanetaryAuroraMaterial } from '@/scene/shaders/auroraShader';
import {
  BlackHoleFormation,
  CometFormation,
  DeepSkyClusterOrNebula,
} from './SpecialFormationVisuals';
import { renderCosmicDiscoveryNode } from './CosmicDiscoveriesVisuals';
import { spaceAudio } from '@/utils/spaceAudio';

interface CelestialBodyNodeProps {
  body: CelestialBodyData;
  scaleMode: ScaleMode;
  comparisonBodyIds: string[];
  sphereSegments: number;
  enableAtmosphere: boolean;
  showCloudsLayer: boolean;
  showLabels: boolean;
  hideAllUi: boolean;
  isPlaying: boolean;
  timeSpeed: number;
  timeDirection: 1 | -1;
  language: Language;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const DEG_TO_RAD = Math.PI / 180;

export function CelestialBodyNode({
  body,
  scaleMode,
  comparisonBodyIds,
  sphereSegments,
  enableAtmosphere,
  showCloudsLayer,
  showLabels,
  hideAllUi,
  isPlaying,
  timeSpeed,
  timeDirection,
  language,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: CelestialBodyNodeProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const coronaBillboardRef = useRef<THREE.Mesh>(null);
  const viewportWidth = useThree((s) => s.size.width);
  const isCompactMobile = viewportWidth < 768;

  const isVisibleInScene =
    scaleMode !== 'comparison' || comparisonBodyIds.includes(body.id);

  const comparisonBodies = useMemo(
    () =>
      scaleMode === 'comparison'
        ? CELESTIAL_BODIES.filter((b) => comparisonBodyIds.includes(b.id))
        : undefined,
    [scaleMode, comparisonBodyIds]
  );

  const radius = getBodyVisualRadiusUnits(body, scaleMode, comparisonBodies);

  // Choose Venus Magellan radar surface when clouds are peeled back!
  const effectiveMapUrl =
    !showCloudsLayer && body.textures.surfaceMap
      ? body.textures.surfaceMap
      : body.textures.map;

  const mainTex = usePlanetTexture(effectiveMapUrl, true, body.visual.baseColor);
  const normalTex = usePlanetTexture(body.textures.normalMap, false, '#8080ff');
  const bumpTex = usePlanetTexture(body.textures.bumpMap, false, '#808080');
  const specTex = usePlanetTexture(body.textures.specularMap, false, '#000000');
  const nightTex = usePlanetTexture(body.textures.nightMap, true, '#000000');
  const cloudsTex = usePlanetTexture(body.textures.cloudsMap, false, '#000000');
  const ringTex = usePlanetTexture(body.textures.ringMap, true, '#d6c7a8');

  // Sun custom animated 2K SDO plasma & corona shaders
  const sunSurfaceMat = useMemo(() => {
    if (body.id !== 'sun') return null;
    return createSunSurfaceMaterial(mainTex);
  }, [body.id, mainTex]);

  const sunCoronaMat = useMemo(() => {
    if (body.id !== 'sun') return null;
    return new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: SUN_CORONA_VERTEX_SHADER,
      fragmentShader: SUN_CORONA_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [body.id]);

  // Photorealistic Earth 2K Day/Night + Normal Relief + Ocean Glint + Cloud Shadows
  const earthMat = useMemo(() => {
    if (body.id !== 'earth') return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uDayMap: { value: mainTex },
        uNightMap: { value: nightTex },
        uNormalMap: { value: normalTex },
        uSpecularMap: { value: specTex },
        uCloudsMap: { value: cloudsTex },
        uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
        uCloudOffset: { value: 0 },
        uEnableAtmosphere: { value: enableAtmosphere ? 1.0 : 0.0 },
        uShowClouds: { value: enableAtmosphere && showCloudsLayer ? 1.0 : 0.0 },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
  }, [
    body.id,
    mainTex,
    nightTex,
    normalTex,
    specTex,
    cloudsTex,
    enableAtmosphere,
    showCloudsLayer,
  ]);

  // Day/Sunset/Night shaded 2K Cloud Layer for Earth
  const earthCloudsMat = useMemo(() => {
    if (body.id !== 'earth') return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uCloudsMap: { value: cloudsTex },
        uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
        uCloudOffset: { value: 0 },
      },
      vertexShader: EARTH_CLOUDS_VERTEX_SHADER,
      fragmentShader: EARTH_CLOUDS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
  }, [body.id, cloudsTex]);

  // Atmosphere Rayleigh halo material
  const atmosphereMat = useMemo(() => {
    if (!body.visual.atmosphereColor || body.id === 'sun') return null;
    return createAtmosphereMaterial(
      body.visual.atmosphereColor,
      body.visual.atmosphereOpacity ?? 0.35
    );
  }, [body.id, body.visual.atmosphereColor, body.visual.atmosphereOpacity]);

  // Polar Aurora curtains (Earth green-violet, Jupiter electric UV-blue, Saturn cyan-violet)
  const auroraMat = useMemo(() => createPlanetaryAuroraMaterial(body.id), [body.id]);

  // Planetary Ring custom 2K shadow-receiving shader (Saturn & Uranus)
  const ringMat = useMemo(() => {
    if (!body.visual.ringInnerRatio || !body.visual.ringOuterRatio) return null;
    const innerR = radius * body.visual.ringInnerRatio;
    const outerR = radius * body.visual.ringOuterRatio;
    return new THREE.ShaderMaterial({
      uniforms: {
        uRingMap: { value: ringTex },
        uInnerRadius: { value: innerR },
        uOuterRadius: { value: outerR },
        uPlanetCenter: { value: new THREE.Vector3() },
        uPlanetRadius: { value: radius },
        uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
      },
      vertexShader: PLANETARY_RING_VERTEX_SHADER,
      fragmentShader: PLANETARY_RING_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });
  }, [body.visual.ringInnerRatio, body.visual.ringOuterRatio, radius, ringTex]);

  useEffect(() => {
    return () => {
      sunSurfaceMat?.dispose();
      sunCoronaMat?.dispose();
      earthMat?.dispose();
      earthCloudsMat?.dispose();
      atmosphereMat?.dispose();
      auroraMat?.dispose();
      ringMat?.dispose();
    };
  }, [sunSurfaceMat, sunCoronaMat, earthMat, earthCloudsMat, atmosphereMat, auroraMat, ringMat]);

  useFrame(({ clock, camera }, delta) => {
    if (!isVisibleInScene || !rootGroupRef.current) return;

    const simMs = simulationClock.getTimeMs();
    const pos = computeBodyScenePosition(body.id, simMs, scaleMode, comparisonBodyIds);
    rootGroupRef.current.position.set(pos.x, pos.y, pos.z);

    const sunWorldX = scaleMode === 'comparison' ? -45 : 0;
    const sunWorldY = scaleMode === 'comparison' ? 25 : 0;
    const sunWorldZ = scaleMode === 'comparison' ? 60 : 0;

    if (spinGroupRef.current) {
      if (isPlaying && timeSpeed > 86_400) {
        // Prevent visual strobing when watching multi-month/year-per-second orbital motion
        const sign = body.physical.siderealRotationHours < 0 ? -1 : 1;
        const smoothRate = body.id === 'sun' ? 0.25 : 0.85;
        spinGroupRef.current.rotation.y += sign * timeDirection * smoothRate * Math.min(delta, 0.1);
      } else {
        spinGroupRef.current.rotation.y = computeAxialRotationRadians(body, simMs);
      }
    }

    if (sunSurfaceMat) {
      sunSurfaceMat.uniforms.uTime.value = clock.getElapsedTime();
    }
    if (sunCoronaMat) {
      sunCoronaMat.uniforms.uTime.value = clock.getElapsedTime();
    }
    if (coronaBillboardRef.current) {
      coronaBillboardRef.current.quaternion.copy(camera.quaternion);
    }

    const cloudShift = (clock.getElapsedTime() * 0.0025) % 1;
    if (earthMat) {
      earthMat.uniforms.uSunWorldPos.value.set(sunWorldX, sunWorldY, sunWorldZ);
      earthMat.uniforms.uCloudOffset.value = cloudShift;
      earthMat.uniforms.uEnableAtmosphere.value = enableAtmosphere ? 1.0 : 0.0;
      earthMat.uniforms.uShowClouds.value =
        enableAtmosphere && showCloudsLayer ? 1.0 : 0.0;
    }

    if (earthCloudsMat) {
      earthCloudsMat.uniforms.uSunWorldPos.value.set(sunWorldX, sunWorldY, sunWorldZ);
      earthCloudsMat.uniforms.uCloudOffset.value = cloudShift;
    }

    if (atmosphereMat) {
      atmosphereMat.uniforms.uSunWorldPos.value.set(sunWorldX, sunWorldY, sunWorldZ);
    }

    if (auroraMat) {
      auroraMat.uniforms.uTime.value = clock.getElapsedTime();
      auroraMat.uniforms.uSunWorldPos.value.set(sunWorldX, sunWorldY, sunWorldZ);
    }

    if (ringMat) {
      ringMat.uniforms.uPlanetCenter.value.set(pos.x, pos.y, pos.z);
      ringMat.uniforms.uPlanetRadius.value = radius;
      ringMat.uniforms.uSunWorldPos.value.set(sunWorldX, sunWorldY, sunWorldZ);
    }
  });

  if (!isVisibleInScene) return null;

  const customDiscoveryVisual = renderCosmicDiscoveryNode(body, radius);
  const axialTiltRad = body.physical.axialTiltDeg * DEG_TO_RAD;
  const segments =
    body.category === 'moon' ? Math.max(32, Math.floor(sphereSegments * 0.8)) : sphereSegments;

  const hitSphereRadius =
    body.category === 'moon'
      ? Math.max(radius * 1.3, 0.08)
      : Math.max(
          radius * 1.28,
          scaleMode === 'true-scale' ? 3.0 : isCompactMobile ? 1.35 : radius * 1.12
        );

  const isPrimarySolarBody = body.id === 'sun' || body.category === 'planet';
  const isDeepSkyBackdrop = body.orbital?.kind === 'deep-sky-j2000';
  const compactDisplayName = body.names[language].split(' (')[0];

  const shouldShowLabel =
    !hideAllUi &&
    showLabels &&
    (scaleMode === 'comparison' ||
      isHovered ||
      (!isSelected &&
        !isDeepSkyBackdrop &&
        (isCompactMobile ? isPrimarySolarBody : body.category !== 'moon')));

  return (
    <group ref={rootGroupRef}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          spaceAudio.playSelectChime();
          onSelect(body.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(body.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        <sphereGeometry args={[hitSphereRadius, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Obliquity (axial tilt) container */}
      {customDiscoveryVisual ? (
        customDiscoveryVisual
      ) : body.category === 'comet' ? (
        <CometFormation body={body} radius={radius} />
      ) : body.category === 'black-hole' ? (
        <BlackHoleFormation body={body} radius={radius} />
      ) : body.category === 'star-cluster' ||
        body.category === 'nebula' ||
        body.category === 'galaxy' ? (
        <DeepSkyClusterOrNebula body={body} radius={radius} />
      ) : (
        <group rotation={[0, 0, -axialTiltRad]}>
          <group ref={spinGroupRef}>
            {body.id === 'sun' && sunSurfaceMat ? (
              <mesh material={sunSurfaceMat}>
                <sphereGeometry args={[radius, segments, segments]} />
              </mesh>
            ) : body.id === 'earth' && earthMat ? (
              <>
                <mesh material={earthMat} castShadow receiveShadow>
                  <sphereGeometry args={[radius, segments, segments]} />
                </mesh>
                {enableAtmosphere && showCloudsLayer && earthCloudsMat && (
                  <mesh material={earthCloudsMat}>
                    <sphereGeometry args={[radius * 1.011, segments, segments]} />
                  </mesh>
                )}
              </>
            ) : (
              <mesh
                castShadow
                receiveShadow
                scale={body.id === 'haumea' ? [1.38, 0.7, 1.06] : [1, 1, 1]}
              >
                <sphereGeometry args={[radius, segments, segments]} />
                <meshStandardMaterial
                  map={mainTex}
                  bumpMap={body.textures.bumpMap ? bumpTex : undefined}
                  bumpScale={body.textures.bumpMap ? radius * 0.018 : 0}
                  roughness={body.visual.roughness}
                  metalness={body.visual.metalness}
                />
              </mesh>
            )}
          </group>

          {/* Polar Aurora Curtains (Earth, Jupiter, Saturn) */}
          {auroraMat && enableAtmosphere && (
            <mesh material={auroraMat}>
              <sphereGeometry args={[radius * 1.028, 64, 48]} />
            </mesh>
          )}

          {/* Planetary Ring System */}
          {ringMat && body.visual.ringInnerRatio && body.visual.ringOuterRatio && (
            <mesh rotation={[Math.PI / 2, 0, 0]} material={ringMat}>
              <ringGeometry
                args={[
                  radius * body.visual.ringInnerRatio,
                  radius * body.visual.ringOuterRatio,
                  160,
                ]}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Sun Corona Billboard */}
      {body.id === 'sun' && sunCoronaMat && enableAtmosphere && (
        <mesh ref={coronaBillboardRef} material={sunCoronaMat}>
          <planeGeometry args={[radius * 5.6, radius * 5.6]} />
        </mesh>
      )}

      {/* Rayleigh Fresnel Atmosphere Halo */}
      {atmosphereMat &&
        enableAtmosphere &&
        !(body.id === 'venus' && !showCloudsLayer) && (
          <mesh material={atmosphereMat}>
            <sphereGeometry args={[radius * 1.046, 48, 48]} />
          </mesh>
        )}

      {/* Floating Label */}
      {shouldShowLabel && (
        <Html
          position={[0, radius * (body.visual.ringOuterRatio ? 1.45 : 1.32) + 0.15, 0]}
          center
          distanceFactor={undefined}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              spaceAudio.playSelectChime();
              onSelect(body.id);
            }}
            className={`group flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-wide transition-all select-none whitespace-nowrap ${
              isSelected
                ? 'bg-sky-500/30 text-sky-100 border border-sky-400/80 shadow-electric scale-105'
                : isHovered
                ? 'bg-slate-900/85 text-white border border-sky-400/50 scale-105'
                : 'bg-slate-950/65 text-slate-200/90 border border-slate-700/50 hover:border-sky-400/50 hover:text-white'
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: body.visual.orbitLineColor }}
            />
            <span>{compactDisplayName}</span>
          </button>
        </Html>
      )}
    </group>
  );
}
