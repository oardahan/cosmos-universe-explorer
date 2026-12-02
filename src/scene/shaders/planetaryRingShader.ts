export const PLANETARY_RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const PLANETARY_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uRingMap;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uPlanetCenter;
  uniform float uPlanetRadius;
  uniform vec3 uSunWorldPos;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    float r = length(vLocalPos.xy);
    float u = (r - uInnerRadius) / max(0.0001, (uOuterRadius - uInnerRadius));
    if (u < 0.0 || u > 1.0) discard;

    vec4 texel = texture2D(uRingMap, vec2(u, 0.5));
    if (texel.a < 0.01) discard;

    // Analytical ray-sphere shadow cast by the parent planet onto the ring plane
    vec3 toSun = normalize(uSunWorldPos - vWorldPos);
    vec3 relPos = vWorldPos - uPlanetCenter;
    float proj = dot(relPos, toSun);

    float shadow = 1.0;
    if (proj < 0.0) {
      // Point is behind the planet relative to the Sun
      vec3 perp = relPos - toSun * proj;
      float distFromAxis = length(perp);
      shadow = smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.04, distFromAxis);
    }

    // Subtle forward/backscattering brightness + ambient cosmic floor
    float lightFactor = mix(0.09, 1.05, shadow);
    gl_FragColor = vec4(texel.rgb * lightFactor, texel.a);
  }
`;
