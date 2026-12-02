import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { CelestialBodyData } from '@/data/types';

const QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ============================================================================
// 1. VOYAGER 1 SPACECRAFT & HELIOSPHERE MAGNETIC SHIELD
// ============================================================================
const HELIOPAUSE_SHIELD_VERTEX = /* glsl */ `
  varying vec3 vNormalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vNormalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const HELIOPAUSE_SHIELD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    // Nose toward +Z: bow-wave compression where solar wind meets interstellar medium
    float nose = clamp(vNormalPos.z * 0.5 + 0.5, 0.0, 1.0);
    float fresnel = pow(1.0 - abs(dot(normalize(vWorldNormal), normalize(vViewDir))), 1.7);
    float waves = 0.65 + 0.35 * sin(vNormalPos.z * 18.0 - uTime * 2.6 + atan(vNormalPos.y, vNormalPos.x) * 4.0);

    vec3 solarCyan = vec3(0.22, 0.74, 0.98);
    vec3 shockViolet = vec3(0.66, 0.45, 0.98);
    vec3 bowGold = vec3(0.98, 0.78, 0.28);

    vec3 col = mix(shockViolet, solarCyan, nose);
    col = mix(col, bowGold, pow(nose, 4.0) * 0.65);

    float alpha = (0.12 + fresnel * 0.65) * waves * (0.35 + 0.65 * pow(nose, 1.3));
    gl_FragColor = vec4(col * 1.3, clamp(alpha, 0.0, 0.85));
  }
`;

export function VoyagerHeliosphereVisual({ radius }: { radius: number }) {
  const probeRef = useRef<THREE.Group>(null);

  const shieldMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: HELIOPAUSE_SHIELD_VERTEX,
        fragmentShader: HELIOPAUSE_SHIELD_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => () => shieldMat.dispose(), [shieldMat]);

  useFrame(({ clock }, delta) => {
    shieldMat.uniforms.uTime.value = clock.getElapsedTime();
    if (probeRef.current) {
      probeRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.5) * 0.06;
      probeRef.current.rotation.y += delta * 0.08;
    }
  });

  const s = radius * 0.28;

  return (
    <group>
      {/* 3D Voyager 1 Spacecraft Model */}
      <group ref={probeRef} rotation={[0.2, -0.45, 0]}>
        {/* 3.7m White Parabolic High-Gain Dish Antenna */}
        <mesh position={[0, 0, -s * 0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[s * 2.2, s * 0.35, s * 0.55, 32, 1, true]} />
          <meshStandardMaterial
            color="#f1f5f9"
            roughness={0.35}
            metalness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Sub-reflector tripod */}
        <mesh position={[0, 0, -s * 1.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[s * 0.22, s * 0.22, s * 1.1, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Ten-sided Decagonal Spacecraft Bus */}
        <mesh position={[0, 0, s * 0.3]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[s * 0.95, s * 0.95, s * 0.72, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.32} />
        </mesh>

        {/* Iconic Gold-Plated Copper GOLDEN RECORD mounted on bus side! */}
        <mesh position={[s * 0.98, 0, s * 0.3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[s * 0.34, s * 0.34, s * 0.05, 28]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#b45309"
            emissiveIntensity={0.45}
            metalness={0.92}
            roughness={0.14}
          />
        </mesh>

        {/* Plutonium-238 RTG Power Boom */}
        <mesh position={[-s * 1.65, -s * 0.35, s * 0.4]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[s * 2.2, s * 0.16, s * 0.16]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[-s * 2.75, -s * 0.6, s * 0.4]} rotation={[0, 0, Math.PI / 2 + 0.22]}>
          <cylinderGeometry args={[s * 0.22, s * 0.22, s * 0.95, 16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.5} />
        </mesh>

        {/* Long Magnetometer Lattice Boom */}
        <mesh position={[s * 2.6, s * 0.4, s * 0.4]} rotation={[0, 0, 0.15]}>
          <boxGeometry args={[s * 4.2, s * 0.08, s * 0.08]} />
          <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Twin Plasma Wave (PWS) V-Antennas */}
        <mesh position={[0, s * 1.6, s * 0.4]} rotation={[0, 0, 0.45]}>
          <cylinderGeometry args={[s * 0.025, s * 0.025, s * 3.2, 8]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0, s * 1.6, s * 0.4]} rotation={[0, 0, -0.45]}>
          <cylinderGeometry args={[s * 0.025, s * 0.025, s * 3.2, 8]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      </group>

      {/* Translucent Magnetic Heliopause Bow-Shock Shield */}
      <mesh scale={[1.85, 1.85, 2.35]} material={shieldMat}>
        <sphereGeometry args={[radius * 0.85, 48, 36]} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 2. BOILING RED SUPERGIANT BETELGEUSE + DUST SHELLS
// ============================================================================
const BETELGEUSE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  void main() {
    // Giant super-granulation plumes (only a few huge cells across the whole star!)
    float superCell = noise3(vNormalPos * 2.3 + vec3(uTime * 0.09, -uTime * 0.07, uTime * 0.05));
    float finePlume = noise3(vNormalPos * 5.8 - vec3(uTime * 0.14, uTime * 0.11, 0.0));
    float heat = clamp(superCell * 0.72 + finePlume * 0.28, 0.0, 1.0);

    float mu = clamp(dot(normalize(vWorldNormal), normalize(vViewDir)), 0.0, 1.0);
    float limb = 0.28 + 0.72 * pow(mu, 0.65);

    vec3 coolCrimson = vec3(0.48, 0.06, 0.02);
    vec3 deepRed = vec3(0.92, 0.22, 0.05);
    vec3 hotAmber = vec3(1.0, 0.72, 0.26);

    vec3 col = mix(coolCrimson, deepRed, smoothstep(0.15, 0.58, heat));
    col = mix(col, hotAmber, smoothstep(0.58, 0.94, heat));

    float rim = pow(1.0 - mu, 2.8);
    gl_FragColor = vec4(col * limb * 1.32 + vec3(0.98, 0.28, 0.08) * rim * 0.9, 1.0);
  }
`;

export function BetelgeuseSupergiantVisual({ radius }: { radius: number }) {
  const starMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: HELIOPAUSE_SHIELD_VERTEX,
        fragmentShader: BETELGEUSE_FRAGMENT,
      }),
    []
  );

  useEffect(() => () => starMat.dispose(), [starMat]);

  useFrame(({ clock }) => {
    starMat.uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <group>
      {/* Slightly asymmetrical bloated convective photosphere */}
      <mesh scale={[1.04, 0.97, 1.02]} material={starMat}>
        <sphereGeometry args={[radius, 64, 64]} />
      </mesh>
      {/* Extended MOLsphere & 2020 Great Dimming Dust Veil */}
      <mesh>
        <sphereGeometry args={[radius * 1.38, 36, 36]} />
        <meshBasicMaterial
          color="#ea580c"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[radius * 0.35, -radius * 0.25, radius * 0.4]}>
        <sphereGeometry args={[radius * 0.85, 24, 24]} />
        <meshBasicMaterial
          color="#451a03"
          transparent
          opacity={0.26}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 3. TRAPPIST-1 7-EXOPLANET SYSTEM & GREEN HABITABLE ZONE RING
// ============================================================================
const TRAPPIST_PLANETS = [
  { name: 'b', rRatio: 0.42, size: 0.095, speed: 4.1, color: '#fb923c' }, // Scorched
  { name: 'c', rRatio: 0.56, size: 0.092, speed: 3.0, color: '#f59e0b' }, // Hot rock
  { name: 'd', rRatio: 0.72, size: 0.072, speed: 2.1, color: '#a3e635' }, // Inner HZ edge
  { name: 'e', rRatio: 0.90, size: 0.086, speed: 1.55, color: '#38bdf8' }, // Prime Ocean HZ!
  { name: 'f', rRatio: 1.10, size: 0.096, speed: 1.12, color: '#2dd4bf' }, // Temperate HZ!
  { name: 'g', rRatio: 1.28, size: 0.104, speed: 0.85, color: '#60a5fa' }, // Outer HZ!
  { name: 'h', rRatio: 1.56, size: 0.068, speed: 0.56, color: '#e2e8f0' }, // Icy outer world
];

export function TrappistSystemVisual({ radius }: { radius: number }) {
  const planetsRef = useRef<(THREE.Mesh | null)[]>([]);

  const orbitCircles = useMemo(() => {
    return TRAPPIST_PLANETS.map((p) => {
      const pts: THREE.Vector3[] = [];
      const orbR = radius * p.rRatio * 1.45;
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * orbR, 0, Math.sin(a) * orbR));
      }
      return { ...p, orbR, pts };
    });
  }, [radius]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    orbitCircles.forEach((p, idx) => {
      const m = planetsRef.current[idx];
      if (!m) return;
      const angle = idx * 1.15 + t * p.speed * 0.55;
      m.position.set(Math.cos(angle) * p.orbR, 0, -Math.sin(angle) * p.orbR);
    });
  });

  return (
    <group rotation={[0.28, 0, 0]}>
      {/* Central Ultra-Cool M8V Red Dwarf Star */}
      <mesh>
        <sphereGeometry args={[radius * 0.24, 36, 36]} />
        <meshBasicMaterial color="#ff4d2e" />
      </mesh>
      <mesh>
        <sphereGeometry args={[radius * 0.36, 32, 32]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Translucent Emerald-Green HABITABLE ZONE (Goldilocks Annulus covering d, e, f, g!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.7 * 1.45, radius * 1.34 * 1.45, 96]} />
        <meshBasicMaterial
          color="#10b981"
          side={THREE.DoubleSide}
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 7 Resonant Rocky Exoplanets */}
      {orbitCircles.map((p, idx) => (
        <group key={p.name}>
          <Line
            points={p.pts}
            color={idx >= 2 && idx <= 5 ? '#34d399' : '#64748b'}
            lineWidth={idx === 3 ? 1.6 : 1.0}
            transparent
            opacity={idx >= 2 && idx <= 5 ? 0.55 : 0.32}
          />
          <mesh
            ref={(el) => {
              planetsRef.current[idx] = el;
            }}
          >
            <sphereGeometry args={[radius * p.size, 24, 24]} />
            <meshStandardMaterial
              color={p.color}
              emissive={p.color}
              emissiveIntensity={0.35}
              roughness={0.55}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 4. RING NEBULA M57 (COLOR-STRATIFIED TORUS + CENTRAL WHITE DWARF)
// ============================================================================
const RING_NEBULA_FRAGMENT = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    // Slight elliptical geometry matching M57
    p.x *= 1.18;
    float r = length(p);
    if (r > 1.05) discard;

    float angle = atan(p.y, p.x);
    float spokes = 0.78 + 0.22 * sin(angle * 28.0 + r * 12.0) * cos(angle * 15.0);

    // Ionization stratification: inner blue He II -> middle emerald [O III] -> outer crimson H-alpha
    vec3 heBlue = vec3(0.22, 0.68, 1.0);
    vec3 oGreen = vec3(0.12, 0.92, 0.68);
    vec3 hRed = vec3(0.98, 0.26, 0.34);

    vec3 col = heBlue;
    col = mix(col, oGreen, smoothstep(0.24, 0.52, r));
    col = mix(col, hRed, smoothstep(0.58, 0.82, r));

    float innerGlow = exp(-r * r * 6.5) * 0.42;
    float mainTorus = exp(-pow((r - 0.62) / 0.19, 2.0)) * spokes * 0.95;
    float outerArcs = exp(-pow((r - 0.92) / 0.06, 2.0)) * (0.5 + 0.5 * sin(r * 65.0)) * 0.28;

    float alpha = clamp(innerGlow + mainTorus + outerArcs, 0.0, 0.95);
    gl_FragColor = vec4(col * 1.35, alpha);
  }
`;

export function RingNebulaVisual({ radius }: { radius: number }) {
  const torusMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: QUAD_VERTEX,
        fragmentShader: RING_NEBULA_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => () => torusMat.dispose(), [torusMat]);

  return (
    <group rotation={[0.35, -0.25, 0.2]}>
      {/* Central 125,000 K White Dwarf Star */}
      <mesh>
        <sphereGeometry args={[radius * 0.065, 20, 20]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Multi-plane barrel depth */}
      <mesh material={torusMat}>
        <planeGeometry args={[radius * 3.1, radius * 3.1]} />
      </mesh>
      <mesh position={[0, 0, radius * 0.22]} rotation={[0.12, 0.1, 0]} material={torusMat}>
        <planeGeometry args={[radius * 2.9, radius * 2.9]} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 5. BINARY NEUTRON STAR MERGER: GRAVITATIONAL WAVES & GOLDEN KILONOVA
// ============================================================================
const GRAV_WAVE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r < 0.08 || r > 1.0) discard;

    float angle = atan(p.y, p.x);
    // Quadrupole m=2 Archimedes spiral gravitational wave strain h+(r, phi, t)
    float phase = 2.0 * angle - r * 26.0 + uTime * 7.5;
    float wave = pow(0.5 + 0.5 * cos(phase), 2.4);
    float env = smoothstep(0.08, 0.22, r) * pow(1.0 - r, 1.25);

    vec3 cyanStrain = vec3(0.22, 0.78, 1.0);
    vec3 goldCore = vec3(1.0, 0.82, 0.32);
    vec3 col = mix(goldCore, cyanStrain, smoothstep(0.12, 0.45, r));

    gl_FragColor = vec4(col * 1.4, wave * env * 0.78);
  }
`;

export function KilonovaGravitationalWaveVisual({ radius }: { radius: number }) {
  const binaryRef = useRef<THREE.Group>(null);

  const gwMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: QUAD_VERTEX,
        fragmentShader: GRAV_WAVE_FRAGMENT,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => () => gwMat.dispose(), [gwMat]);

  useFrame(({ clock }, delta) => {
    gwMat.uniforms.uTime.value = clock.getElapsedTime();
    if (binaryRef.current) {
      binaryRef.current.rotation.y += delta * 3.75;
    }
  });

  return (
    <group rotation={[0.42, 0, -0.15]}>
      {/* Propagating Spacetime Gravitational-Wave Spiral Sheet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={gwMat}>
        <planeGeometry args={[radius * 4.2, radius * 4.2]} />
      </mesh>

      {/* Inspiraling Binary Neutron Stars */}
      <group ref={binaryRef}>
        <mesh position={[radius * 0.22, 0, 0]} scale={[1.28, 0.92, 0.92]}>
          <sphereGeometry args={[radius * 0.11, 24, 24]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
        <mesh position={[-radius * 0.22, 0, 0]} scale={[1.28, 0.92, 0.92]}>
          <sphereGeometry args={[radius * 0.11, 24, 24]} />
          <meshBasicMaterial color="#bae6fd" />
        </mesh>
      </group>

      {/* Expanding Gold & Lanthanide Kilonova Shell */}
      <mesh>
        <sphereGeometry args={[radius * 0.62, 32, 32]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Short Gamma-Ray Burst Polar Cones */}
      <mesh position={[0, radius * 1.15, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[radius * 0.34, radius * 2.2, 20, 1, true]} />
        <meshBasicMaterial
          color="#c084fc"
          side={THREE.DoubleSide}
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -radius * 1.15, 0]}>
        <coneGeometry args={[radius * 0.34, radius * 2.2, 20, 1, true]} />
        <meshBasicMaterial
          color="#c084fc"
          side={THREE.DoubleSide}
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// 6. GRAVITATIONAL LENSING EINSTEIN RING & QUASAR
// ============================================================================
const EINSTEIN_RING_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);

    // Tangential magnified Einstein arcs around r = 0.58 & r = 0.76
    float arcMask1 = smoothstep(0.2, 0.95, sin(ang * 2.0 + 0.6));
    float arc1 = exp(-pow((r - 0.58) / 0.028, 2.0)) * (0.28 + 0.72 * arcMask1);

    float arcMask2 = smoothstep(0.35, 0.98, cos(ang * 3.0 - 1.1));
    float arc2 = exp(-pow((r - 0.76) / 0.022, 2.0)) * arcMask2 * 0.85;

    // 4-image Einstein Cross Quasar knots
    float crossKnots = exp(-pow((r - 0.38) / 0.035, 2.0)) * pow(abs(cos(ang * 2.0)), 14.0) * 1.4;

    // Subtle violet dark-matter gravitational potential glow
    float dmHalo = exp(-r * r * 4.2) * 0.26;

    vec3 col = vec3(0.45, 0.52, 0.98) * dmHalo +
               vec3(0.38, 0.78, 1.0) * (arc1 + crossKnots) +
               vec3(0.98, 0.52, 0.22) * arc2;

    float alpha = clamp(dmHalo + arc1 + arc2 + crossKnots, 0.0, 0.95);
    gl_FragColor = vec4(col * 1.35, alpha);
  }
`;

export function GravitationalLensVisual({ radius }: { radius: number }) {
  const billboardRef = useRef<THREE.Mesh>(null);

  const lensMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: QUAD_VERTEX,
        fragmentShader: EINSTEIN_RING_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => () => lensMat.dispose(), [lensMat]);

  useFrame(({ camera, clock }) => {
    lensMat.uniforms.uTime.value = clock.getElapsedTime();
    if (billboardRef.current) {
      billboardRef.current.quaternion.copy(camera.quaternion);
    }
  });

  // Cluster member golden elliptical galaxies
  const clusterGalaxies = [
    [0, 0, 0, 0.22],
    [0.32, 0.18, -0.15, 0.11],
    [-0.28, -0.22, 0.12, 0.12],
    [0.18, -0.3, 0.2, 0.09],
    [-0.35, 0.24, -0.1, 0.1],
  ];

  return (
    <group>
      {clusterGalaxies.map(([gx, gy, gz, gs], idx) => (
        <mesh
          key={idx}
          position={[gx * radius, gy * radius, gz * radius]}
          scale={[1.35, 0.85, 1.0]}
        >
          <sphereGeometry args={[radius * gs, 20, 20]} />
          <meshBasicMaterial color="#fde68a" />
        </mesh>
      ))}

      <mesh ref={billboardRef} material={lensMat}>
        <planeGeometry args={[radius * 3.6, radius * 3.6]} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 7. ANTENNAE COLLIDING GALAXIES (DUAL CORES + STARBURST + TIDAL TAILS)
// ============================================================================
export function AntennaeGalaxiesVisual({ radius }: { radius: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const count = 4600;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const gold = new THREE.Color('#fde68a');
    const pinkBurst = new THREE.Color('#f472b6');
    const blueTail = new THREE.Color('#60a5fa');

    for (let i = 0; i < count; i++) {
      const r1 = (((Math.sin(i * 12.9898 + 1.7) * 43758.5453) % 1) + 1) % 1;
      const r2 = (((Math.sin(i * 78.233 + 5.3) * 24634.6345) % 1) + 1) % 1;
      const r3 = (((Math.sin(i * 39.117 + 8.9) * 19532.8172) % 1) + 1) % 1;

      if (i < 2800) {
        // Two merging spiral disks centered at (-0.42 R, +0.15 R) and (+0.42 R, -0.15 R)
        const second = i % 2 === 1;
        const cx = (second ? 0.42 : -0.42) * radius;
        const cy = (second ? -0.12 : 0.12) * radius;
        const dist = Math.pow(r1, 0.8) * radius * 0.92;
        const ang = r2 * Math.PI * 2 + dist * 1.8;

        pos[i * 3] = cx + Math.cos(ang) * dist;
        pos[i * 3 + 1] = cy + (r3 - 0.5) * radius * 0.22;
        pos[i * 3 + 2] = Math.sin(ang) * dist;

        // Overlap bridge bursts in hot pink/magenta!
        const inBridge = Math.abs(pos[i * 3]) < radius * 0.42 && Math.abs(pos[i * 3 + 2]) < radius * 0.48;
        const c = inBridge && r3 > 0.35 ? pinkBurst : gold.clone().lerp(blueTail, dist / radius);
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      } else {
        // Two long sweeping curved tidal tails ("Antennae"!)
        const upperTail = i % 2 === 0;
        const t = r1; // 0..1 along tail
        const sign = upperTail ? 1 : -1;
        const arcAngle = t * 2.35;
        const tailR = radius * (0.55 + t * 2.15);
        const spread = (r2 - 0.5) * radius * (0.14 + t * 0.22);

        pos[i * 3] = sign * Math.cos(arcAngle) * tailR + spread;
        pos[i * 3 + 1] = sign * (Math.sin(arcAngle * 0.8) * radius * 0.75) + (r3 - 0.5) * radius * 0.14;
        pos[i * 3 + 2] = Math.sin(arcAngle) * tailR + spread;

        const c = blueTail.clone().lerp(new THREE.Color('#e0f2fe'), 1 - t * 0.6);
        const fade = 1 - t * 0.55;
        col[i * 3] = c.r * fade;
        col[i * 3 + 1] = c.g * fade;
        col[i * 3 + 2] = c.b * fade;
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.45, -0.3, 0.15]}>
      <points geometry={geometry}>
        <pointsMaterial
          size={2.5}
          sizeAttenuation={false}
          vertexColors
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

// ============================================================================
// 8. THE COSMIC WEB (FILAMENTS, VOIDS, LANIAKEA) & CMB SHELL
// ============================================================================
export function CosmicWebCmbVisual({ radius }: { radius: number }) {
  const webGroupRef = useRef<THREE.Group>(null);

  const { lineGeo, nodeGeo } = useMemo(() => {
    // Generate 46 supercluster nodes inside sphere (node 0 at origin = Laniakea!)
    const nodes: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0)];
    for (let i = 1; i < 46; i++) {
      const s1 = (((Math.sin(i * 19.31 + 2.1) * 43758.54) % 1) + 1) % 1;
      const s2 = (((Math.sin(i * 73.17 + 7.4) * 24634.63) % 1) + 1) % 1;
      const s3 = (((Math.sin(i * 41.89 + 4.9) * 19532.81) % 1) + 1) % 1;
      const u = s1 * 2 - 1;
      const phi = s2 * Math.PI * 2;
      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      const rad = (0.28 + Math.pow(s3, 0.7) * 1.45) * radius;
      nodes.push(new THREE.Vector3(rad * sq * Math.cos(phi), rad * u, rad * sq * Math.sin(phi)));
    }

    // Connect nearby superclusters into a 3D Cosmic Web of filaments + sprinkle galaxies along filaments!
    const segPositions: number[] = [];
    const galaxyPos: number[] = [];
    const galaxyCol: number[] = [];

    const violet = new THREE.Color('#a78bfa');
    const gold = new THREE.Color('#fde68a');
    const cyan = new THREE.Color('#38bdf8');

    for (let i = 0; i < nodes.length; i++) {
      // Node highlight galaxies
      for (let k = 0; k < 28; k++) {
        const j1 = (((Math.sin((i * 31 + k) * 12.9) * 43758.5) % 1) + 1) % 1 - 0.5;
        const j2 = (((Math.sin((i * 31 + k) * 78.2) * 24634.6) % 1) + 1) % 1 - 0.5;
        const j3 = (((Math.sin((i * 31 + k) * 39.4) * 19532.8) % 1) + 1) % 1 - 0.5;
        galaxyPos.push(
          nodes[i].x + j1 * radius * 0.16,
          nodes[i].y + j2 * radius * 0.16,
          nodes[i].z + j3 * radius * 0.16
        );
        const c = i === 0 ? gold : gold.clone().lerp(violet, 0.35);
        galaxyCol.push(c.r, c.g, c.b);
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const d = nodes[i].distanceTo(nodes[j]);
        if (d < radius * 0.92) {
          segPositions.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
          // Sprinkle filament galaxies along bridge
          for (let s = 1; s < 14; s++) {
            const t = s / 14;
            const jitter = (((Math.sin((i * 17 + j * 13 + s) * 51.7) * 19283.4) % 1) + 1) % 1 - 0.5;
            galaxyPos.push(
              THREE.MathUtils.lerp(nodes[i].x, nodes[j].x, t) + jitter * radius * 0.08,
              THREE.MathUtils.lerp(nodes[i].y, nodes[j].y, t) - jitter * radius * 0.08,
              THREE.MathUtils.lerp(nodes[i].z, nodes[j].z, t) + jitter * radius * 0.06
            );
            const c = violet.clone().lerp(cyan, Math.abs(t - 0.5));
            galaxyCol.push(c.r * 0.85, c.g * 0.85, c.b * 0.85);
          }
        }
      }
    }

    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(segPositions, 3));

    const ng = new THREE.BufferGeometry();
    ng.setAttribute('position', new THREE.Float32BufferAttribute(galaxyPos, 3));
    ng.setAttribute('color', new THREE.Float32BufferAttribute(galaxyCol, 3));

    return { lineGeo: lg, nodeGeo: ng };
  }, [radius]);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      nodeGeo.dispose();
    };
  }, [lineGeo, nodeGeo]);

  useFrame((_, delta) => {
    if (webGroupRef.current) {
      webGroupRef.current.rotation.y += delta * 0.045;
    }
  });

  return (
    <group ref={webGroupRef}>
      {/* Dark-Matter Filament Scaffolding */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Thousands of Supercluster & Filament Galaxies */}
      <points geometry={nodeGeo}>
        <pointsMaterial
          size={2.6}
          sizeAttenuation={false}
          vertexColors
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Outer Translucent Cosmic Microwave Background (CMB) Horizon Sphere */}
      <mesh>
        <sphereGeometry args={[radius * 1.95, 36, 36]} />
        <meshBasicMaterial
          color="#38bdf8"
          side={THREE.BackSide}
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function renderCosmicDiscoveryNode(
  body: CelestialBodyData,
  radius: number
): JSX.Element | null {
  switch (body.id) {
    case 'voyager-heliosphere':
      return <VoyagerHeliosphereVisual radius={radius} />;
    case 'betelgeuse':
      return <BetelgeuseSupergiantVisual radius={radius} />;
    case 'trappist-1':
      return <TrappistSystemVisual radius={radius} />;
    case 'ring-nebula':
      return <RingNebulaVisual radius={radius} />;
    case 'kilonova-gw170817':
      return <KilonovaGravitationalWaveVisual radius={radius} />;
    case 'quasar-lensing':
      return <GravitationalLensVisual radius={radius} />;
    case 'antennae-galaxies':
      return <AntennaeGalaxiesVisual radius={radius} />;
    case 'cosmic-web':
      return <CosmicWebCmbVisual radius={radius} />;
    default:
      return null;
  }
}
