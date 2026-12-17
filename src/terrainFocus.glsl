// A soft terrain-only lens effect. Sky and star materials do not write depth.
uniform sampler2D imageMap, depthMap;
uniform vec2 clip, pixel;
uniform float strength;
varying vec2 coord;

void main() {
  vec3 original = texture2D(imageMap, coord).rgb;
  float z = texture2D(depthMap, coord).x;
  gl_FragColor = vec4(original, 1.);
  if (z >= 1.) return;
  float d = (clip.x * clip.y) / (clip.y - z * (clip.y - clip.x));
  float radius = strength * (3.4 * (1. - smoothstep(1.5, 8., d))
                            + 1.95 * smoothstep(24., 160., d));
  if (radius < .12) return;

  // Golden-angle disk, rejecting sky pixels and the opposite side of large
  // depth discontinuities so the light of a setting Sun stays on the sky.
  vec3 sum = original;
  float weight = 1.;
  vec2 dir = vec2(1., 0.);
  for (int i=0; i<10; i++) {
    vec2 p = coord + dir * pixel * radius * sqrt((float(i)+.5)*.1);
    float other = texture2D(depthMap, p).x;
    float keep = (1. - step(1., other)) *
      (1. - smoothstep(.18, .58, abs(other-z)/max(1.-z, .000001)));
    sum += keep * texture2D(imageMap, p).rgb;
    weight += keep;
    dir = mat2(-.73737,.67549,-.67549,-.73737) * dir;
  }
  gl_FragColor.rgb = sum / weight;
}
