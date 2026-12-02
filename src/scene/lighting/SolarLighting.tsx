import type { ScaleMode } from '@/data/types';

interface SolarLightingProps {
  scaleMode: ScaleMode;
  enableShadows: boolean;
}

export function SolarLighting({ scaleMode, enableShadows }: SolarLightingProps) {
  if (scaleMode === 'comparison') {
    return (
      <>
        <ambientLight intensity={0.35} color="#dbeafe" />
        <directionalLight
          position={[-45, 28, 60]}
          intensity={2.45}
          color="#fffbeb"
          castShadow={enableShadows}
        />
        <directionalLight position={[35, -15, -30]} intensity={0.28} color="#38bdf8" />
      </>
    );
  }

  return (
    <>
      {/* Subtle starlight ambient fill so night hemispheres remain readable in space */}
      <ambientLight intensity={0.11} color="#93c5fd" />
      <hemisphereLight args={['#cbd5e1', '#0f172a', 0.08]} />
      {/* Heliocentric Omni-Directional Solar PointLight (decay=0 so outer ice giants stay cleanly illuminated!) */}
      <pointLight
        position={[0, 0, 0]}
        intensity={2.7}
        decay={0}
        distance={0}
        color="#fff9eb"
        castShadow={enableShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </>
  );
}
