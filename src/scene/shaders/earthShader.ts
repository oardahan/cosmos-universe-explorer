export const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vWorldTangent;
  varying vec3 vWorldBitangent;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;

    mat3 normalMat = mat3(modelMatrix);
    vec3 N = normalize(normalMat * normal);
    // Construct spherical longitude tangent for accurate normal-map mountain relief
    vec3 upAxis = normalize(normalMat * vec3(0.0, 1.0, 0.0));
    vec3 T = cross(upAxis, N);
    if (length(T) < 0.001) {
      T = normalize(normalMat * vec3(1.0, 0.0, 0.0));
    } else {
      T = normalize(T);
    }
    vec3 B = normalize(cross(N, T));

    vWorldNormal = N;
    vWorldTangent = T;
    vWorldBitangent = B;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uNormalMap;
  uniform sampler2D uSpecularMap;
  uniform sampler2D uCloudsMap;
  uniform vec3 uSunWorldPos;
  uniform float uCloudOffset;
  uniform float uEnableAtmosphere;
  uniform float uShowClouds;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vWorldTangent;
  varying vec3 vWorldBitangent;

  void main() {
    vec3 Ngeom = normalize(vWorldNormal);
    vec3 T = normalize(vWorldTangent);
    vec3 B = normalize(vWorldBitangent);

    // Perturb surface normal with real 2K Earth normal map (Himalayas, Andes, Rockies)
    vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
    mapN.xy *= 1.65;
    vec3 N = normalize(T * mapN.x + B * mapN.y + Ngeom * mapN.z);

    vec3 L = normalize(uSunWorldPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float ndotlGeom = dot(Ngeom, L);
    float ndotl = dot(N, L);

    float dayFactor = smoothstep(-0.14, 0.16, ndotlGeom);
    float nightFactor = 1.0 - smoothstep(-0.18, 0.05, ndotlGeom);
    float twilight = exp(-pow((ndotlGeom + 0.015) / 0.10, 2.0));

    // Convert sRGB texture samples carefully for rich cinematic contrast
    vec3 dayTex = texture2D(uDayMap, vUv).rgb;
    vec3 nightTex = texture2D(uNightMap, vUv).rgb;
    float specMask = texture2D(uSpecularMap, vUv).r;

    // Sample offset cloud shadow (works for both RGB-luminance JPG and RGBA PNG)
    vec4 cloudSample = texture2D(uCloudsMap, vec2(fract(vUv.x + uCloudOffset + 0.0018), vUv.y));
    float cloudDensity = max(cloudSample.r, cloudSample.a * (1.0 - step(0.99, cloudSample.a))) * uShowClouds;
    if (cloudSample.a < 0.995) {
      cloudDensity = cloudSample.a * uShowClouds;
    } else {
      cloudDensity = dot(cloudSample.rgb, vec3(0.3333)) * uShowClouds;
    }

    float diffuse = max(ndotl, 0.0);
    vec3 litDay = dayTex * (0.04 + 1.14 * diffuse) * (1.0 - cloudDensity * 0.34);

    // Realistic ocean sun-glint
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 56.0) * specMask * smoothstep(-0.02, 0.25, ndotlGeom);
    vec3 oceanGlint = vec3(1.0, 0.94, 0.84) * spec * 0.65 * (1.0 - cloudDensity * 0.75);

    // Rayleigh atmospheric horizon glow & warm sunset terminator
    float fresnel = pow(1.0 - max(dot(Ngeom, V), 0.0), 3.2);
    vec3 atmoRim = vec3(0.24, 0.58, 1.0) * fresnel * smoothstep(-0.22, 0.42, ndotlGeom) * 0.58 * uEnableAtmosphere;
    vec3 sunsetBand = vec3(0.96, 0.40, 0.14) * twilight * 0.20 * uEnableAtmosphere;

    // Crisp golden Black Marble city lights on nightside
    vec3 cityLights = pow(nightTex, vec3(1.25)) * vec3(1.15, 0.95, 0.72) * nightFactor * (1.0 - cloudDensity * 0.62) * 1.55;

    vec3 finalColor = litDay * dayFactor + oceanGlint + sunsetBand + atmoRim + cityLights + dayTex * 0.012;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const EARTH_CLOUDS_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const EARTH_CLOUDS_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uCloudsMap;
  uniform vec3 uSunWorldPos;
  uniform float uCloudOffset;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec2 uvShifted = vec2(fract(vUv.x + uCloudOffset), vUv.y);
    vec4 sampleTex = texture2D(uCloudsMap, uvShifted);

    // Support both luminance JPG (alpha == 1.0) and RGBA PNG cloud maps seamlessly
    float density = sampleTex.a < 0.995
      ? sampleTex.a
      : smoothstep(0.08, 0.92, dot(sampleTex.rgb, vec3(0.3333)));

    if (density < 0.015) discard;

    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunWorldPos - vWorldPos);
    float ndotl = dot(N, L);

    float dayLit = smoothstep(-0.16, 0.25, ndotl);
    float sunset = exp(-pow((ndotl + 0.02) / 0.11, 2.0));

    vec3 cloudColor = vec3(0.98, 0.99, 1.0) * (0.03 + 1.02 * dayLit) + vec3(1.0, 0.52, 0.24) * sunset * 0.42;
    gl_FragColor = vec4(cloudColor, density * 0.90);
  }
`;
