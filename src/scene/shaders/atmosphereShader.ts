import * as THREE from 'three';

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform vec3 uSunWorldPos;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    // BackSide shell: normal points outward, view vector points to camera
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunWorldPos - vWorldPos);

    float viewDot = clamp(dot(-N, V), 0.0, 1.0);
    float rim = pow(1.0 - viewDot, 2.6);
    float sunLight = smoothstep(-0.32, 0.45, dot(N, L));

    float alpha = rim * sunLight * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createAtmosphereMaterial(
  colorHex: string,
  opacity: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uSunWorldPos: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: ATMOSPHERE_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
