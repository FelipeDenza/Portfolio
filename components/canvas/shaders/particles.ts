export const particlesVertexShader = /* glsl */ `
  attribute vec3 aOrigin;
  attribute vec3 aTarget;
  attribute float aDelay;

  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform vec2 uMouse;
  uniform vec2 uMouseLocal;
  uniform float uDisplaceRadius;
  uniform float uDisplaceStrength;

  varying float vAlpha;

  void main() {
    float localProgress = clamp((uProgress - aDelay) / max(0.0001, 1.0 - aDelay), 0.0, 1.0);
    float eased = 1.0 - pow(1.0 - localProgress, 3.0);

    vec3 pos = mix(aOrigin, aTarget, eased);

    // Idle breathing + cursor parallax only kick in once mostly assembled,
    // so the assembly motion itself reads cleanly with nothing else competing.
    float settle = smoothstep(0.85, 1.0, uProgress);
    pos.x += sin(uTime * 0.6 + aTarget.y * 3.0) * 0.015 * settle;
    pos.y += cos(uTime * 0.5 + aTarget.x * 3.0) * 0.015 * settle;
    pos.x += uMouse.x * 0.15 * settle;
    pos.y += uMouse.y * 0.08 * settle;

    // Liquid displacement: particles near the cursor get pushed outward,
    // falling off smoothly with distance — like a fingertip pressing water.
    // uMouseLocal is lerped in JS, so both the push-in and the settle-back
    // read as organic rather than snapping to the cursor.
    vec2 toParticle = pos.xy - uMouseLocal;
    float distToMouse = length(toParticle);
    float influence = smoothstep(uDisplaceRadius, 0.0, distToMouse) * settle;
    vec2 pushDir = distToMouse > 0.0001 ? normalize(toParticle) : vec2(0.0);
    pos.xy += pushDir * influence * uDisplaceStrength;
    pos.z += influence * uDisplaceStrength * 0.5;

    vAlpha = mix(0.2, 1.0, eased);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const particlesFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uReveal;
  uniform float uSectionVisible;

  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - 0.5;
    float dist = length(centered);
    float circle = smoothstep(0.5, 0.3, dist);
    if (circle <= 0.0) discard;
    gl_FragColor = vec4(uColor, circle * vAlpha * uReveal * uSectionVisible);
  }
`;
