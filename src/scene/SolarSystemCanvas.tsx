import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { CELESTIAL_BODIES, SOLAR_SYSTEM_GUIDED_TOUR } from '@/data/solarSystemBodies';
import { simulationClock } from '@/simulation/simulationClock';
import { resolveQualityProfile, useCosmosStore } from '@/stores/useCosmosStore';
import { CosmicBackdrop } from '@/scene/effects/CosmicBackdrop';
import { AsteroidBelts } from '@/scene/celestial-bodies/AsteroidBelts';
import { OrbitLines } from '@/scene/celestial-bodies/OrbitLines';
import { CelestialBodyNode } from '@/scene/celestial-bodies/CelestialBodyNode';
import { CameraRig } from '@/scene/camera/CameraRig';
import { SolarLighting } from '@/scene/lighting/SolarLighting';
import { Fallback2DSolarSystem } from '@/components/Fallback2DSolarSystem';

export function checkWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function SimulationTicker({ onFpsSample }: { onFpsSample: (fps: number) => void }) {
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const timeSpeed = useCosmosStore((s) => s.timeSpeed);
  const timeDirection = useCosmosStore((s) => s.timeDirection);
  const showFps = useCosmosStore((s) => s.showFps);

  const framesRef = useRef(0);
  const accSecRef = useRef(0);

  useFrame((_, delta) => {
    simulationClock.tick(delta, timeSpeed, timeDirection, isPlaying);

    if (showFps) {
      framesRef.current += 1;
      accSecRef.current += delta;
      if (accSecRef.current >= 0.5) {
        onFpsSample(Math.round(framesRef.current / accSecRef.current));
        framesRef.current = 0;
        accSecRef.current = 0;
      }
    }
  });

  return null;
}

export function SolarSystemCanvas() {
  const [webglSupported, setWebglSupported] = useState<boolean>(() => checkWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const [fps, setFps] = useState<number>(60);

  const qualityPreset = useCosmosStore((s) => s.qualityPreset);
  const enableBloom = useCosmosStore((s) => s.enableBloom);
  const starDensityMultiplier = useCosmosStore((s) => s.starDensityMultiplier);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const showBelts = useCosmosStore((s) => s.showBelts);
  const enableAtmosphere = useCosmosStore((s) => s.enableAtmosphere);
  const showCloudsLayer = useCosmosStore((s) => s.showCloudsLayer);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const comparisonBodyIds = useCosmosStore((s) => s.comparisonBodyIds);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const hoveredBodyId = useCosmosStore((s) => s.hoveredBodyId);
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const timeSpeed = useCosmosStore((s) => s.timeSpeed);
  const timeDirection = useCosmosStore((s) => s.timeDirection);
  const language = useCosmosStore((s) => s.language);
  const reducedMotion = useCosmosStore((s) => s.reducedMotion);
  const cinematicMode = useCosmosStore((s) => s.cinematicMode);
  const photoMode = useCosmosStore((s) => s.photoMode);
  const photoHideHud = useCosmosStore((s) => s.photoHideHud);
  const showFps = useCosmosStore((s) => s.showFps);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const setHoveredBody = useCosmosStore((s) => s.setHoveredBody);

  // Guided Tour auto-advance timer
  const tourActive = useCosmosStore((s) => s.tourActive);
  const tourStopIndex = useCosmosStore((s) => s.tourStopIndex);
  const tourAutoAdvance = useCosmosStore((s) => s.tourAutoAdvance);
  const setTourStopIndex = useCosmosStore((s) => s.setTourStopIndex);

  useEffect(() => {
    if (!tourActive) return;
    const stop = SOLAR_SYSTEM_GUIDED_TOUR[tourStopIndex];
    if (!stop) return;
    selectBody(stop.bodyId, false);

    if (!tourAutoAdvance) return;
    const timer = window.setTimeout(() => {
      const nextIdx = (tourStopIndex + 1) % SOLAR_SYSTEM_GUIDED_TOUR.length;
      setTourStopIndex(nextIdx);
    }, stop.durationSec * 1000);

    return () => window.clearTimeout(timer);
  }, [tourActive, tourStopIndex, tourAutoAdvance, selectBody, setTourStopIndex]);

  const quality = resolveQualityProfile(
    cinematicMode && qualityPreset === 'auto' ? 'cinematic' : qualityPreset,
    enableBloom
  );

  const hideAllUi = cinematicMode || (photoMode && photoHideHud);

  if (!webglSupported || contextLost) {
    return <Fallback2DSolarSystem />;
  }

  return (
    <div className="relative w-full h-full select-none" data-testid="cosmos-3d-viewport">
      <Canvas
        dpr={quality.dpr}
        shadows={quality.enableShadows}
        camera={{ position: [0, 75, 145], fov: 45, near: 0.05, far: 160000 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
          logarithmicDepthBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
        onError={() => setWebglSupported(false)}
      >
        <color attach="background" args={['#03050a']} />

        <SimulationTicker onFpsSample={setFps} />
        <CameraRig />
        <SolarLighting scaleMode={scaleMode} enableShadows={quality.enableShadows} />

        <CosmicBackdrop
          starCount={Math.round(quality.starCount * starDensityMultiplier)}
          reducedMotion={reducedMotion}
        />

        <OrbitLines
          visible={showOrbits}
          scaleMode={scaleMode}
          selectedBodyId={selectedBodyId}
          hoveredBodyId={hoveredBodyId}
        />

        <AsteroidBelts
          mainBeltCount={quality.asteroidCount}
          kuiperCount={quality.kuiperCount}
          scaleMode={scaleMode}
          visible={showBelts}
        />

        <group>
          {CELESTIAL_BODIES.map((body) => (
            <CelestialBodyNode
              key={body.id}
              body={body}
              scaleMode={scaleMode}
              comparisonBodyIds={comparisonBodyIds}
              sphereSegments={quality.sphereSegments}
              enableAtmosphere={enableAtmosphere}
              showCloudsLayer={showCloudsLayer}
              showLabels={showLabels}
              hideAllUi={hideAllUi}
              isPlaying={isPlaying}
              timeSpeed={timeSpeed}
              timeDirection={timeDirection}
              language={language}
              isSelected={selectedBodyId === body.id}
              isHovered={hoveredBodyId === body.id}
              onSelect={(id) => selectBody(id, !tourActive)}
              onHover={setHoveredBody}
            />
          ))}
        </group>

        {quality.enablePostProcessing && quality.bloomIntensity > 0 && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={quality.bloomIntensity}
              luminanceThreshold={0.82}
              luminanceSmoothing={0.45}
              mipmapBlur
            />
          </EffectComposer>
        )}
      </Canvas>

      {showFps && !hideAllUi && (
        <div
          className="pointer-events-none fixed top-16 right-4 z-20 cosmos-pill rounded-lg px-2.5 py-1 text-[11px] font-mono text-sky-300"
          aria-live="polite"
        >
          {fps} FPS • {qualityPreset.toUpperCase()}
        </div>
      )}
    </div>
  );
}
