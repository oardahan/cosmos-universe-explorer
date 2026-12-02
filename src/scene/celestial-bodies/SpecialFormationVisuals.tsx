import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CelestialBodyData } from '@/data/types';
import { AU_IN_KM, computeBodyPhysicalPositionKm } from '@/simulation/orbits/keplerSolver';
import { simulationClock } from '@/simulation/simulationClock';

// ============================================================================
// 1. REAL-TIME ANTI-SOLAR COMET RENDERER (Halley & Encke)
// ============================================================================
const COMET_TAIL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const COMET_TAIL_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // vUv.y: 0 at coma head -> 1 at far tail tip; vUv.x across width
    float along = 1.0 - vUv.y;
    float radial = abs(vUv.x - 0.5) * 2.0;
    float edgeFade = pow(clamp(1.0 - radial, 0.0, 1.0), 1.8);
    float lengthFade = pow(clamp(along, 0.0, 1.0), 1.65) * smoothstep(0.0, 0.08, 1.0 - along);
    float striations = 0.82 + 0.18 * sin(vUv.x * 28.0 + uTime * 3.2 - along * 8.0);

    float alpha = edgeFade * lengthFade * striations * uOpacity;
    gl_FragColor = vec4(uColor * 1.35, alpha);
  }
`;

export function CometFormation({
  body,
  radius,
}: {
  body: CelestialBodyData;
  radius: number;
}) {
  const tailGroupRef = useRef<THREE.Group>(null);
  const comaBillboardRef = useRef<THREE.Mesh>(null);

  const ionTailMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#38bdf8') },
          uTime: { value: 0 },
          uOpacity: { value: 0.78 },
        },
        vertexShader: COMET_TAIL_VERTEX,
        fragmentShader: COMET_TAIL_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const dustTailMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#fde68a') },
          uTime: { value: 0 },
          uOpacity: { value: 0.52 },
        },
        vertexShader: COMET_TAIL_VERTEX,
        fragmentShader: COMET_TAIL_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const comaMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#34d399') },
        },
        vertexShader: COMET_TAIL_VERTEX,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float r = length((vUv - 0.5) * 2.0);
            if (r > 1.0) discard;
            float glow = exp(-r * 3.4) * smoothstep(1.0, 0.65, r);
            vec3 col = mix(uColor, vec3(0.88, 1.0, 0.98), clamp(glow * 1.4, 0.0, 1.0));
            gl_FragColor = vec4(col * 1.3, glow * 0.88);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      ionTailMat.dispose();
      dustTailMat.dispose();
      comaMat.dispose();
    };
  }, [ionTailMat, dustTailMat, comaMat]);

  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const antiSunVec = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);

  useFrame(({ clock, camera }) => {
    const simMs = simulationClock.getTimeMs();
    const physKm = computeBodyPhysicalPositionKm(body.id, simMs);
    const rAu = Math.max(0.25, Math.hypot(physKm.x, physKm.y, physKm.z) / AU_IN_KM);

    // Tail always points strictly away from the Sun (+Y of cone aligned to antiSunVec)
    if (tailGroupRef.current) {
      antiSunVec.set(physKm.x, physKm.y, physKm.z);
      if (antiSunVec.lengthSq() < 1e-6) antiSunVec.set(1, 0, 0);
      else antiSunVec.normalize();

      quat.setFromUnitVectors(upVec, antiSunVec);
      tailGroupRef.current.quaternion.copy(quat);

      // Tails blaze & stretch dramatically near perihelion (< 2 AU) and shrink far out
      const activity = Math.max(0.22, Math.min(2.6, 1.65 / Math.pow(rAu, 0.65)));
      tailGroupRef.current.scale.set(1, activity, 1);
      ionTailMat.uniforms.uOpacity.value = Math.min(0.92, 0.35 + activity * 0.32);
      dustTailMat.uniforms.uOpacity.value = Math.min(0.68, 0.22 + activity * 0.24);
    }

    ionTailMat.uniforms.uTime.value = clock.getElapsedTime();
    dustTailMat.uniforms.uTime.value = clock.getElapsedTime() * 0.7;

    if (comaBillboardRef.current) {
      comaBillboardRef.current.quaternion.copy(camera.quaternion);
    }
  });

  const tailLen = Math.max(radius * 26, 8.5);

  return (
    <group>
      {/* Irregular Dark Icy Nucleus */}
      <mesh scale={[1.35, 0.78, 0.92]}>
        <dodecahedronGeometry args={[radius, 1]} />
        <meshStandardMaterial color="#334155" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Glowing Emerald Diatomic Carbon (C2) Coma */}
      <mesh ref={comaBillboardRef} material={comaMat}>
        <planeGeometry args={[radius * 11, radius * 11]} />
      </mesh>

      {/* Anti-Solar Dual Tails (+Y axis rotated dynamically away from Sun!) */}
      <group ref={tailGroupRef}>
        {/* Straight Electric-Blue Ion/Plasma Tail */}
        <mesh position={[0, tailLen * 0.5, 0]} rotation={[Math.PI, 0, 0]} material={ionTailMat}>
          <coneGeometry args={[radius * 2.1, tailLen, 24, 1, true]} />
        </mesh>

        {/* Broader Slightly-Offset Golden Dust Tail */}
        <mesh
          position={[radius * 1.1, tailLen * 0.42, 0]}
          rotation={[Math.PI, 0, -0.14]}
          material={dustTailMat}
        >
          <coneGeometry args={[radius * 4.2, tailLen * 0.84, 24, 1, true]} />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 2. RELATIVISTIC BLACK HOLE + GRAVITATIONAL LENSING + SYNCHROTRON JETS
// ============================================================================
const ACCRETION_DISK_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uHotColor;
  uniform vec3 uWarmColor;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r < 0.25 || r > 1.0) discard;

    float u = (r - 0.25) / 0.75;
    float angle = atan(p.y, p.x);

    // Differential Keplerian swirl (faster near ISCO)
    float omega = 1.8 / pow(r, 1.35);
    float swirl = angle + uTime * omega - log(r) * 7.5;
    float filaments = 0.55 + 0.45 * sin(swirl * 5.0) * cos(swirl * 3.0 - uTime * 1.2);

    // Relativistic Doppler beaming: left/approaching side brighter & bluer-white
    float doppler = 0.68 + 0.48 * (-p.x / max(0.25, r));

    float radialProfile = smoothstep(0.0, 0.14, u) * pow(1.0 - u, 1.45);
    vec3 col = mix(uWarmColor, uHotColor, clamp((1.0 - u) * 0.8 + filaments * 0.35, 0.0, 1.0));
    col = mix(col, vec3(0.88, 0.95, 1.0), clamp((doppler - 0.85) * 1.6, 0.0, 0.65));

    float alpha = radialProfile * (0.65 + 0.35 * filaments) * clamp(doppler, 0.25, 1.35);
    gl_FragColor = vec4(col * 1.45 * doppler, clamp(alpha, 0.0, 0.96));
  }
`;

const LENSING_HALO_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uRingColor;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Sharp Photon Ring right at r = 0.31 + upper/lower Einstein-lensed disk arches
    float photonRing = exp(-pow((r - 0.305) / 0.022, 2.0)) * 1.45;
    float einsteinArch = exp(-pow((r - 0.37) / 0.085, 2.0)) * pow(abs(p.y) / max(0.2, r), 1.4) * 0.85;
    float outerGlow = exp(-max(0.0, r - 0.29) * 5.2) * step(0.28, r) * 0.42;

    float doppler = 0.78 + 0.32 * (-p.x / max(0.2, r));
    float total = (photonRing + einsteinArch + outerGlow) * doppler;

    vec3 col = mix(uRingColor, vec3(1.0, 0.97, 0.88), clamp(photonRing, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.35, clamp(total, 0.0, 0.95));
  }
`;

export function BlackHoleFormation({
  body,
  radius,
}: {
  body: CelestialBodyData;
  radius: number;
}) {
  const billboardRef = useRef<THREE.Mesh>(null);
  const hasRelativisticJets = body.id === 'm87';

  const diskMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uHotColor: { value: new THREE.Color('#fef08a') },
          uWarmColor: { value: new THREE.Color('#ea580c') },
        },
        vertexShader: COMET_TAIL_VERTEX,
        fragmentShader: ACCRETION_DISK_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const lensMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uRingColor: { value: new THREE.Color('#fb923c') },
        },
        vertexShader: COMET_TAIL_VERTEX,
        fragmentShader: LENSING_HALO_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const jetMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#60a5fa') },
          uTime: { value: 0 },
          uOpacity: { value: 0.85 },
        },
        vertexShader: COMET_TAIL_VERTEX,
        fragmentShader: COMET_TAIL_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      diskMat.dispose();
      lensMat.dispose();
      jetMat.dispose();
    };
  }, [diskMat, lensMat, jetMat]);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    diskMat.uniforms.uTime.value = t;
    lensMat.uniforms.uTime.value = t;
    jetMat.uniforms.uTime.value = t * 1.8;
    if (billboardRef.current) {
      billboardRef.current.quaternion.copy(camera.quaternion);
    }
  });

  const shadowR = radius * 0.42;
  const diskOuter = radius * 3.4;
  const jetLen = radius * 7.5;

  return (
    <group>
      {/* Pitch-Black Event Horizon Shadow */}
      <mesh renderOrder={2}>
        <sphereGeometry args={[shadowR, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Camera-Aligned Photon Ring & Gravitational Lensing Einstein Arches */}
      <mesh ref={billboardRef} material={lensMat} renderOrder={3}>
        <planeGeometry args={[shadowR * 6.8, shadowR * 6.8]} />
      </mesh>

      {/* Inclined Swirling Relativistic Accretion Disk */}
      <group rotation={[0.26, 0, -0.18]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={diskMat} renderOrder={4}>
          <planeGeometry args={[diskOuter, diskOuter]} />
        </mesh>

        {/* M87* Bipolar Relativistic Synchrotron Plasma Jets */}
        {hasRelativisticJets && (
          <>
            <mesh position={[0, jetLen * 0.5, 0]} rotation={[Math.PI, 0, 0]} material={jetMat}>
              <coneGeometry args={[radius * 0.55, jetLen, 24, 1, true]} />
            </mesh>
            <mesh position={[0, -jetLen * 0.5, 0]} material={jetMat}>
              <coneGeometry args={[radius * 0.55, jetLen, 24, 1, true]} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

// ============================================================================
// 3. STAR CLUSTERS, VOLUMETRIC NEBULAE, PULSAR & SPIRAL GALAXY
// ============================================================================
const NEBULA_CLOUD_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uSeed;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise2(p);
      p = p * 2.08 + vec2(1.7, -1.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float n1 = fbm2(p * 2.6 + vec2(uSeed, -uSeed * 0.7));
    float n2 = fbm2(p * 5.2 + vec2(n1 * 1.8));
    float mask = pow(clamp(1.0 - r, 0.0, 1.0), 1.65) * smoothstep(0.22, 0.86, n2);

    vec3 col = mix(uColorA, uColorB, clamp(n1 * 1.25, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.25, mask * 0.52);
  }
`;

export function DeepSkyClusterOrNebula({
  body,
  radius,
}: {
  body: CelestialBodyData;
  radius: number;
}) {
  const pulsarRotorRef = useRef<THREE.Group>(null);
  const galaxyGroupRef = useRef<THREE.Group>(null);

  const particleGeo = useMemo(() => {
    const isGlobular = body.subClass === 'globular-cluster';
    const isGalaxy = body.category === 'galaxy';
    const count = isGalaxy ? 4200 : isGlobular ? 3000 : 420;

    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colCore = new THREE.Color(body.visual.secondaryColor);
    const colOuter = new THREE.Color(body.visual.baseColor);
    const colPinkHII = new THREE.Color('#f472b6');

    for (let i = 0; i < count; i++) {
      const r1 = (((Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1) + 1) % 1;
      const r2 = (((Math.sin(i * 78.233 + 9.7) * 24634.6345) % 1) + 1) % 1;
      const r3 = (((Math.sin(i * 37.719 + 2.3) * 19532.8172) % 1) + 1) % 1;

      if (isGalaxy) {
        // Two-arm logarithmic spiral galaxy + central golden bulge
        const arm = i % 2 === 0 ? 0 : Math.PI;
        const distNorm = Math.pow(r1, 0.72);
        const r = distNorm * radius * 2.35;
        const theta = arm + distNorm * 5.2 + (r2 - 0.5) * (0.55 + (1 - distNorm) * 1.2);
        const thickness = (r3 - 0.5) * radius * (distNorm < 0.22 ? 0.42 : 0.12);

        pos[i * 3] = r * Math.cos(theta);
        pos[i * 3 + 1] = thickness;
        pos[i * 3 + 2] = r * Math.sin(theta);

        let c = colCore.clone().lerp(colOuter, Math.min(1, distNorm * 1.35));
        if (distNorm > 0.3 && r3 > 0.88) c = colPinkHII;
        const b = 0.55 + 0.45 * (1 - distNorm * 0.5);
        col[i * 3] = c.r * b;
        col[i * 3 + 1] = c.g * b;
        col[i * 3 + 2] = c.b * b;
      } else if (isGlobular) {
        // Dense King-profile spherical swarm
        const u = r1 * 2 - 1;
        const phi = r2 * Math.PI * 2;
        const sq = Math.sqrt(Math.max(0, 1 - u * u));
        const rad = Math.pow(r3, 2.1) * radius * 1.75;

        pos[i * 3] = rad * sq * Math.cos(phi);
        pos[i * 3 + 1] = rad * u;
        pos[i * 3 + 2] = rad * sq * Math.sin(phi);

        // Mix golden K-giants, white stars, and rare sapphire blue stragglers
        const c =
          r2 > 0.9
            ? new THREE.Color('#93c5fd')
            : colCore.clone().lerp(new THREE.Color('#ffffff'), r1 * 0.7);
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      } else {
        // Open cluster / Embedded OB stars in Nebula
        const u = r1 * 2 - 1;
        const phi = r2 * Math.PI * 2;
        const sq = Math.sqrt(Math.max(0, 1 - u * u));
        const rad = (0.15 + Math.pow(r3, 1.3) * 1.35) * radius;

        pos[i * 3] = rad * sq * Math.cos(phi);
        pos[i * 3 + 1] = rad * u;
        pos[i * 3 + 2] = rad * sq * Math.sin(phi);

        const c = new THREE.Color('#dbeafe').lerp(colOuter, r2 * 0.5);
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [body.category, body.subClass, body.visual.baseColor, body.visual.secondaryColor, radius]);

  const nebulaPlanes = useMemo(() => {
    if (body.category !== 'nebula' && body.id !== 'pleiades') return [];
    const seeds = [1.3, 3.7, 6.1];
    return seeds.map(
      (seed) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uColorA: { value: new THREE.Color(body.visual.baseColor) },
            uColorB: { value: new THREE.Color(body.visual.secondaryColor) },
            uSeed: { value: seed },
          },
          vertexShader: COMET_TAIL_VERTEX,
          fragmentShader: NEBULA_CLOUD_FRAGMENT,
          side: THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
    );
  }, [body.category, body.id, body.visual.baseColor, body.visual.secondaryColor]);

  const pulsarBeamMat = useMemo(() => {
    if (body.id !== 'crab-nebula') return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#38bdf8') },
        uTime: { value: 0 },
        uOpacity: { value: 0.9 },
      },
      vertexShader: COMET_TAIL_VERTEX,
      fragmentShader: COMET_TAIL_FRAGMENT,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [body.id]);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      nebulaPlanes.forEach((m) => m.dispose());
      pulsarBeamMat?.dispose();
    };
  }, [particleGeo, nebulaPlanes, pulsarBeamMat]);

  useFrame(({ clock }, delta) => {
    if (pulsarRotorRef.current && pulsarBeamMat) {
      pulsarRotorRef.current.rotation.y += delta * 6.5;
      pulsarBeamMat.uniforms.uTime.value = clock.getElapsedTime() * 2.0;
    }
    if (galaxyGroupRef.current) {
      galaxyGroupRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <group rotation={body.category === 'galaxy' ? [0.95, 0.3, -0.4] : [0, 0, 0]}>
      <group ref={galaxyGroupRef}>
        <points geometry={particleGeo}>
          <pointsMaterial
            size={body.category === 'galaxy' ? 2.2 : 3.1}
            sizeAttenuation={false}
            vertexColors
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>

      {/* Volumetric Intersecting 3D Emission / Reflection Nebula Shells */}
      {nebulaPlanes.length === 3 && (
        <>
          <mesh rotation={[0.2, 0.4, 0]} material={nebulaPlanes[0]}>
            <planeGeometry args={[radius * 3.4, radius * 3.4]} />
          </mesh>
          <mesh rotation={[1.2, -0.5, 0.6]} material={nebulaPlanes[1]}>
            <planeGeometry args={[radius * 3.2, radius * 3.2]} />
          </mesh>
          <mesh rotation={[-0.7, 1.1, -0.4]} material={nebulaPlanes[2]}>
            <planeGeometry args={[radius * 3.0, radius * 3.0]} />
          </mesh>
        </>
      )}

      {/* Crab Nebula Magnetized Neutron Star & Rotating Lighthouse Pulsar Beams */}
      {body.id === 'crab-nebula' && pulsarBeamMat && (
        <group>
          <mesh>
            <sphereGeometry args={[radius * 0.09, 24, 24]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Equatorial Chandra Synchrotron Wisps */}
          <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
            <ringGeometry args={[radius * 0.35, radius * 0.72, 64]} />
            <meshBasicMaterial
              color="#38bdf8"
              side={THREE.DoubleSide}
              transparent
              opacity={0.38}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Spinning Lighthouse Beams */}
          <group ref={pulsarRotorRef}>
            <group rotation={[0, 0, 0.62]}>
              <mesh
                position={[0, radius * 1.4, 0]}
                rotation={[Math.PI, 0, 0]}
                material={pulsarBeamMat}
              >
                <coneGeometry args={[radius * 0.38, radius * 2.8, 20, 1, true]} />
              </mesh>
              <mesh position={[0, -radius * 1.4, 0]} material={pulsarBeamMat}>
                <coneGeometry args={[radius * 0.38, radius * 2.8, 20, 1, true]} />
              </mesh>
            </group>
          </group>
        </group>
      )}
    </group>
  );
}
