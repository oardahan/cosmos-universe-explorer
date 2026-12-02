import * as THREE from 'three';

export const SUN_SURFACE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormalPos = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SUN_SURFACE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uBaseMap;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3d(vec3 x) {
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

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3d(p);
      p = p * 2.05 + vec3(0.11, -0.15, 0.19);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Subtle convective distortion of the real 2K SDO solar photosphere map
    float flowA = fbm(vNormalPos * 7.5 + vec3(uTime * 0.035, -uTime * 0.02, uTime * 0.025));
    float flowB = fbm(vNormalPos * 16.0 - vec3(uTime * 0.05, uTime * 0.04, 0.0));

    vec2 warpUv1 = vec2(fract(vUv.x + (flowA - 0.5) * 0.012 + uTime * 0.0012), clamp(vUv.y + (flowB - 0.5) * 0.01, 0.002, 0.998));
    vec2 warpUv2 = vec2(fract(vUv.x - (flowB - 0.5) * 0.009 - uTime * 0.0008), clamp(vUv.y - (flowA - 0.5) * 0.008, 0.002, 0.998));

    vec3 tex1 = texture2D(uBaseMap, warpUv1).rgb;
    vec3 tex2 = texture2D(uBaseMap, warpUv2).rgb;
    vec3 sdoColor = mix(tex1, tex2, 0.38);

    // Physical Eddington solar limb darkening: mu = N . V
    float mu = clamp(dot(normalize(vWorldNormal), normalize(vViewDir)), 0.0, 1.0);
    float limbDarkening = 0.34 + 0.66 * pow(mu, 0.52);

    // Boost white-hot active regions while preserving dark sunspot umbrae
    float lum = dot(sdoColor, vec3(0.299, 0.587, 0.114));
    vec3 hotBoost = mix(sdoColor, vec3(1.0, 0.97, 0.86), smoothstep(0.58, 0.96, lum + (flowB - 0.5) * 0.18));

    float rim = pow(1.0 - mu, 3.6);
    vec3 col = hotBoost * limbDarkening * 1.25 + vec3(1.0, 0.44, 0.09) * rim * 0.88;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const SUN_CORONA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SUN_CORONA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    if (r > 1.0) discard;

    float angle = atan(centered.y, centered.x);
    float rays = 0.92 + 0.08 * sin(angle * 9.0 + uTime * 0.35) * cos(angle * 5.0 - uTime * 0.22);
    float glow = exp(-r * 3.6 / rays) * smoothstep(1.0, 0.72, r);
    float innerHide = smoothstep(0.18, 0.32, r);

    vec3 col = mix(vec3(1.0, 0.45, 0.10), vec3(1.0, 0.90, 0.62), clamp(glow * 1.6, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.2, glow * innerHide * 0.85);
  }
`;

export function createSunSurfaceMaterial(baseTexture: THREE.Texture | null): THREE.ShaderMaterial {
  const fallbackTex = new THREE.DataTexture(new Uint8Array([255, 180, 60, 255]), 1, 1);
  fallbackTex.needsUpdate = true;

  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseMap: { value: baseTexture ?? fallbackTex },
      uTime: { value: 0 },
    },
    vertexShader: SUN_SURFACE_VERTEX_SHADER,
    fragmentShader: SUN_SURFACE_FRAGMENT_SHADER,
  });
}
