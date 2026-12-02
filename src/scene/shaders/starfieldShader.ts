export const STARFIELD_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpikeStrength;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vSpike;
  varying float vTwinkle;

  void main() {
    vColor = color;
    vSpike = aSpikeStrength;

    float scint = 1.0 + (1.0 - uReducedMotion) * 0.16 * sin(uTime * 2.1 + aPhase) * cos(uTime * 1.3 - aPhase * 0.7);
    vTwinkle = scint;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (0.92 + 0.08 * scint);
  }
`;

export const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vSpike;
  varying float vTwinkle;

  void main() {
    vec2 uv = (gl_PointCoord - 0.5) * 2.0;
    float r2 = dot(uv, uv);
    if (r2 > 1.0) discard;

    // Sharp Airy-disk white-hot stellar core + chromatic blackbody halo
    float core = exp(-r2 * 22.0);
    float halo = exp(-r2 * 4.8) * 0.62;

    // Delicate 4-point optical telescope diffraction spikes for bright stars
    float spikeX = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 3.0);
    float spikeY = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 3.0);
    float spikes = (spikeX + spikeY) * vSpike * 0.72;

    float intensity = (core * 1.35 + halo + spikes) * vTwinkle;
    vec3 finalRgb = mix(vColor, vec3(1.0, 0.99, 0.98), clamp(core * 0.85, 0.0, 1.0));

    gl_FragColor = vec4(finalRgb * intensity, clamp(intensity, 0.0, 1.0));
  }
`;
