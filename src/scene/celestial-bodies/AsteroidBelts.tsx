import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { ScaleMode } from '@/data/types';
import {
  mapEducationalHeliocentricAuToUnits,
  TRUE_SCALE_KM_PER_UNIT,
} from '@/simulation/scale/scaleEngine';
import { AU_IN_KM } from '@/simulation/orbits/keplerSolver';
import { simulationClock } from '@/simulation/simulationClock';
import { msToDaysSinceJ2000 } from '@/simulation/time/julianDate';

interface AsteroidBeltsProps {
  mainBeltCount: number;
  kuiperCount: number;
  scaleMode: ScaleMode;
  visible: boolean;
}

interface BeltParticle {
  semiMajorAu: number;
  eccentricity: number;
  inclinationRad: number;
  initialAngle: number;
  meanMotionRadPerDay: number;
  scale: number;
}

function generateBeltParticles(
  count: number,
  minAu: number,
  maxAu: number,
  maxInclinationDeg: number,
  seedOffset: number
): BeltParticle[] {
  const arr: BeltParticle[] = [];
  for (let i = 0; i < count; i++) {
    const r1 = ((Math.sin((i + seedOffset) * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const r2 = ((Math.sin((i + seedOffset) * 78.233) * 29432.1823) % 1 + 1) % 1;
    const r3 = ((Math.sin((i + seedOffset) * 39.425) * 17329.9142) % 1 + 1) % 1;
    const r4 = ((Math.sin((i + seedOffset) * 91.713) * 61823.4129) % 1 + 1) % 1;

    const aAu = minAu + r1 * (maxAu - minAu);
    const periodDays = 365.256 * Math.pow(aAu, 1.5);
    arr.push({
      semiMajorAu: aAu,
      eccentricity: r2 * 0.14,
      inclinationRad: ((r3 - 0.5) * 2 * maxInclinationDeg * Math.PI) / 180,
      initialAngle: r4 * Math.PI * 2,
      meanMotionRadPerDay: (Math.PI * 2) / periodDays,
      scale: 0.45 + r2 * 0.95,
    });
  }
  return arr;
}

export function AsteroidBelts({
  mainBeltCount,
  kuiperCount,
  scaleMode,
  visible,
}: AsteroidBeltsProps) {
  const mainMeshRef = useRef<THREE.InstancedMesh>(null);
  const kuiperMeshRef = useRef<THREE.InstancedMesh>(null);
  const lastDaysRef = useRef<number>(Number.NaN);
  const lastScaleModeRef = useRef<ScaleMode | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const mainParticles = useMemo(
    () => generateBeltParticles(mainBeltCount, 2.18, 3.25, 11, 100),
    [mainBeltCount]
  );

  const kuiperParticles = useMemo(
    () => generateBeltParticles(kuiperCount, 30.5, 48.5, 17, 5000),
    [kuiperCount]
  );

  const shouldRender = visible && scaleMode !== 'comparison';

  useEffect(() => {
    const mainMesh = mainMeshRef.current;
    const kuiperMesh = kuiperMeshRef.current;
    return () => {
      mainMesh?.geometry.dispose();
      kuiperMesh?.geometry.dispose();
    };
  }, []);

  useFrame(() => {
    if (!shouldRender) return;
    const days = msToDaysSinceJ2000(simulationClock.getTimeMs());
    if (
      lastScaleModeRef.current === scaleMode &&
      Math.abs(days - lastDaysRef.current) < 0.015
    ) {
      return;
    }
    lastDaysRef.current = days;
    lastScaleModeRef.current = scaleMode;
    const isTrue = scaleMode === 'true-scale';

    if (mainMeshRef.current) {
      for (let i = 0; i < mainParticles.length; i++) {
        const p = mainParticles[i];
        const angle = p.initialAngle + p.meanMotionRadPerDay * days;
        const rAu = p.semiMajorAu * (1 - p.eccentricity * Math.cos(angle));
        const rScene = isTrue
          ? (rAu * AU_IN_KM) / TRUE_SCALE_KM_PER_UNIT
          : mapEducationalHeliocentricAuToUnits(rAu);

        dummy.position.set(
          rScene * Math.cos(angle),
          rScene * Math.sin(p.inclinationRad) * Math.sin(angle * 1.3),
          -rScene * Math.sin(angle)
        );
        const s = isTrue ? p.scale * 0.06 : p.scale * 0.09;
        dummy.scale.set(s, s * 0.72, s * 0.85);
        dummy.rotation.set(angle * 0.5, angle, 0);
        dummy.updateMatrix();
        mainMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      mainMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (kuiperMeshRef.current) {
      for (let i = 0; i < kuiperParticles.length; i++) {
        const p = kuiperParticles[i];
        const angle = p.initialAngle + p.meanMotionRadPerDay * days;
        const rAu = p.semiMajorAu * (1 - p.eccentricity * Math.cos(angle));
        const rScene = isTrue
          ? (rAu * AU_IN_KM) / TRUE_SCALE_KM_PER_UNIT
          : mapEducationalHeliocentricAuToUnits(rAu);

        dummy.position.set(
          rScene * Math.cos(angle),
          rScene * Math.sin(p.inclinationRad) * Math.sin(angle),
          -rScene * Math.sin(angle)
        );
        const s = isTrue ? p.scale * 0.16 : p.scale * 0.14;
        dummy.scale.set(s, s * 0.8, s);
        dummy.updateMatrix();
        kuiperMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      kuiperMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  if (!shouldRender) return null;

  return (
    <group>
      <instancedMesh
        ref={mainMeshRef}
        args={[undefined, undefined, mainParticles.length]}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.92} metalness={0.08} />
      </instancedMesh>

      <instancedMesh
        ref={kuiperMeshRef}
        args={[undefined, undefined, kuiperParticles.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#93c5fd" roughness={0.75} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}
