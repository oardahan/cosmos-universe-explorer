import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CELESTIAL_BODIES } from '@/data/solarSystemBodies';
import type { CelestialBodyData, ScaleMode } from '@/data/types';
import { sampleFullOrbitPhysicalKm } from '@/simulation/orbits/keplerSolver';
import {
  computeBodyScenePosition,
  mapHeliocentricVectorKmToScene,
  TRUE_SCALE_KM_PER_UNIT,
} from '@/simulation/scale/scaleEngine';
import { simulationClock } from '@/simulation/simulationClock';
import { J2000_UTC_MS } from '@/simulation/time/julianDate';

interface SingleOrbitLineProps {
  body: CelestialBodyData;
  scaleMode: Exclude<ScaleMode, 'comparison'>;
  isHighlighted: boolean;
}

function SingleOrbitLine({ body, scaleMode, isHighlighted }: SingleOrbitLineProps) {
  const groupRef = useRef<THREE.Group>(null);

  const points = useMemo(() => {
    const rawKm = sampleFullOrbitPhysicalKm(body, J2000_UTC_MS, body.category === 'moon' ? 96 : 220);
    if (rawKm.length === 0) return [];

    if (body.orbital?.kind === 'heliocentric-j2000') {
      return rawKm.map((pt) => {
        const sc = mapHeliocentricVectorKmToScene(pt, scaleMode);
        return new THREE.Vector3(sc.x, sc.y, sc.z);
      });
    }

    if (body.orbital?.kind === 'planetocentric-j2000') {
      const satOrb = body.orbital;
      return rawKm.map((pt) => {
        if (scaleMode === 'true-scale') {
          return new THREE.Vector3(
            pt.x / TRUE_SCALE_KM_PER_UNIT,
            pt.y / TRUE_SCALE_KM_PER_UNIT,
            pt.z / TRUE_SCALE_KM_PER_UNIT
          );
        }
        const rKm = Math.sqrt(pt.x * pt.x + pt.y * pt.y + pt.z * pt.z);
        const factor =
          rKm > 0 ? (satOrb.educationalOrbitRadius * (rKm / satOrb.semiMajorAxisKm)) / rKm : 0;
        return new THREE.Vector3(pt.x * factor, pt.y * factor, pt.z * factor);
      });
    }
    return [];
  }, [body, scaleMode]);

  useFrame(() => {
    if (body.category === 'moon' && body.parentId && groupRef.current) {
      const parentPos = computeBodyScenePosition(
        body.parentId,
        simulationClock.getTimeMs(),
        scaleMode
      );
      groupRef.current.position.set(parentPos.x, parentPos.y, parentPos.z);
    }
  });

  if (points.length < 2) return null;

  const opacity = isHighlighted
    ? 0.88
    : body.category === 'moon'
    ? 0.24
    : body.category === 'dwarf-planet'
    ? 0.22
    : 0.36;

  return (
    <group ref={groupRef}>
      <Line
        points={points}
        color={isHighlighted ? '#38bdf8' : body.visual.orbitLineColor}
        lineWidth={isHighlighted ? 1.8 : 1.0}
        transparent
        opacity={opacity}
      />
    </group>
  );
}

interface OrbitLinesProps {
  visible: boolean;
  scaleMode: ScaleMode;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
}

export function OrbitLines({
  visible,
  scaleMode,
  selectedBodyId,
  hoveredBodyId,
}: OrbitLinesProps) {
  if (!visible || scaleMode === 'comparison') return null;

  return (
    <group>
      {CELESTIAL_BODIES.filter((b) => b.orbital !== null).map((body) => (
        <SingleOrbitLine
          key={`${body.id}-${scaleMode}`}
          body={body}
          scaleMode={scaleMode}
          isHighlighted={body.id === selectedBodyId || body.id === hoveredBodyId}
        />
      ))}
    </group>
  );
}
