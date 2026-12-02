import * as THREE from 'three';

export const AURORA_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const AURORA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uSunWorldPos;
  uniform float uPolarLatMin;
  uniform float uPolarLatMax;
  uniform float uIntensity;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    float absY = abs(vLocalPos.y);
    // Auroral oval ring around North & South magnetic poles (~64°..80° latitude)
    float oval = smoothstep(uPolarLatMin, uPolarLatMin + 0.055, absY) *
                 (1.0 - smoothstep(uPolarLatMax - 0.045, uPolarLatMax, absY));
    if (oval < 0.005) discard;

    float lon = atan(vLocalPos.z, vLocalPos.x);

    // Shimmering vertical auroral curtain folds
    float curtain1 = 0.5 + 0.5 * sin(lon * 9.0 + uTime * 1.35 + sin(lon * 3.0 - uTime * 0.6) * 2.2);
    float curtain2 = 0.5 + 0.5 * cos(lon * 17.0 - uTime * 1.9 + cos(lon * 5.0 + uTime * 0.8) * 1.5);
    float ribbons = pow(curtain1 * 0.65 + curtain2 * 0.35, 2.2);

    // Brighter on nightside/twilight, subtle on dayside
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunWorldPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float nightBoost = mix(1.0, 0.32, smoothstep(-0.2, 0.45, dot(N, L)));

    // Limb enhancement when viewed tangentially
    float viewGrazing = 0.45 + 0.85 * pow(1.0 - abs(dot(N, V)), 1.4);

    vec3 col = mix(uPrimaryColor, uSecondaryColor, smoothstep(0.35, 0.9, curtain2));
    float alpha = oval * ribbons * nightBoost * viewGrazing * uIntensity;

    gl_FragColor = vec4(col * 1.4, clamp(alpha, 0.0, 0.92));
  }
`;

export function createPlanetaryAuroraMaterial(bodyId: string): THREE.ShaderMaterial | null {
  if (bodyId === 'earth') {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPrimaryColor: { value: new THREE.Color('#34d399') }, // 557.7nm atomic oxygen green
        uSecondaryColor: { value: new THREE.Color('#c084fc') }, // N2+ violet-magenta crown
        uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
        uPolarLatMin: { value: 0.86 }, // ~60° lat
        uPolarLatMax: { value: 0.985 }, // ~80° lat
        uIntensity: { value: 0.85 },
      },
      vertexShader: AURORA_VERTEX_SHADER,
      fragmentShader: AURORA_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  if (bodyId === 'jupiter') {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPrimaryColor: { value: new THREE.Color('#38bdf8') }, // Intense electric blue-UV
        uSecondaryColor: { value: new THREE.Color('#818cf8') },
        uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
        uPolarLatMin: { value: 0.90 },
        uPolarLatMax: { value: 0.992 },
        uIntensity: { value: 1.05 },
      },
      vertexShader: AURORA_VERTEX_SHADER,
      fragmentShader: AURORA_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  if (bodyId === 'saturn') {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPrimaryColor: { value: new THREE.Color('#67e8f9') },
        uSecondaryColor: { value: new THREE.Color('#c084fc') },
        uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
        uPolarLatMin: { value: 0.91 },
        uPolarLatMax: { value: 0.99 },
        uIntensity: { value: 0.72 },
      },
      vertexShader: AURORA_VERTEX_SHADER,
      fragmentShader: AURORA_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  return null;
}
