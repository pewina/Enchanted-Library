// Optional additive fragment shader for future custom firefly particles.
// Keep the Three.js point-sprite material premultiplied and additive blended.
uniform vec3 uGlowColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec2 p = vUv - 0.5;
  float d = length(p) * 2.0;
  float halo = exp(-6.0 * d) * smoothstep(1.0, 0.05, d);
  float core = exp(-38.0 * d);
  float alpha = clamp((halo * 0.55 + core) * uOpacity, 0.0, 1.0);
  gl_FragColor = vec4(uGlowColor * (halo + core), alpha);
}
