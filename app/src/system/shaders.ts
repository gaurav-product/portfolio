/** The small programs that draw light on each surface. The sun sits at 0, 0, 0, so the way to the light is always -wp. */

/** Film curve and screen colours. Every surface ends with this: it needs `col` and `alpha`. */
const OUT = `col = max(col, 0.); col = (col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14);
  gl_FragColor = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)), alpha);`;

/** wp: the point in space. wn: which way the surface faces. vu: the place on the picture. */
export const VERT = `varying vec3 wp, wn; varying vec2 vu;
void main(){ vu = uv; vec4 p = modelMatrix * vec4(position, 1.); wp = p.xyz; wn = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * p; }`;

export const SKY_VERT = "varying vec2 vu; void main(){ vu = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
export const SKY = `uniform sampler2D map; varying vec2 vu;
void main(){ vec3 col = texture2D(map, vu).rgb * .2; float alpha = 1.; ${OUT} }`;

export const STARS_VERT = `attribute vec3 col; attribute float sz; varying vec3 c; uniform float px;
void main(){ c = col; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = sz * px * 1.35; }`;
export const STARS = "varying vec3 c; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(c, smoothstep(.5, .08, d)); }";

/** The sun: two slow layers of the same picture, darker at the edge. */
export const SUN = `uniform sampler2D map; uniform float time; varying vec3 wp, wn; varying vec2 vu;
void main(){
  vec3 V = normalize(cameraPosition - wp); float m = max(dot(normalize(wn), V), 0.);
  vec3 a = texture2D(map, vu + vec2(time * .0011, 0.)).rgb;
  vec3 b = texture2D(map, vu * vec2(1., 1.) + vec2(.37 - time * .0017, sin(time * .02) * .004)).rgb;
  vec3 col = mix(a, b, .45); col = pow(col, vec3(1.6)) * vec3(3.1, 1.5, .72);
  col *= mix(.35, 1.3, pow(m, .7)); col += vec3(1.6, .55, .12) * pow(1. - m, 3.);
  float alpha = 1.; ${OUT} }`;

/** The glow is a flat square that always faces the camera. */
export const GLOW_VERT = `varying vec2 u;
void main(){ u = uv * 2. - 1.; vec4 c = viewMatrix * modelMatrix * vec4(0., 0., 0., 1.); float s = length(modelMatrix[0].xyz);
  c.xy += position.xy * s; gl_Position = projectionMatrix * c; }`;
export const GLOW = `varying vec2 u; uniform float time, k;
float h(float x){ return fract(sin(x * 91.7) * 4375.5); }
float n(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h(i), h(i + 1.), f); }
void main(){
  float r = length(u) * 7.; if (r > 7.) discard;
  float a = atan(u.y, u.x) / 6.28318 + .5, e = max(r - 1., 0.);
  float ray = mix(n(a * 26. + time * .03), n(26. - a * 26. + time * .02), .5) * .5 + mix(n(a * 74.), n(74. - a * 74.), .5) * .5;
  float cor = exp(-e * 2.7) * (.55 + .8 * ray), wide = pow(max(1. - r / 7., 0.), 3.2) * .34, in1 = smoothstep(.96, 1.02, r);
  vec3 c = vec3(1., .62, .26) * cor * .95 * in1 + vec3(1., .72, .42) * wide + vec3(1., .9, .75) * exp(-e * 9.) * .5 * in1;
  gl_FragColor = vec4(c * k, 1.); }`;

/** A planet or a moon. aux holds height (red), water (green) and what shines at night (blue). */
export const SURFACE = `uniform sampler2D map, aux, strip; uniform vec3 air, glow, C, ringN, ring; uniform float bump, airy, expo;
varying vec3 wp, wn; varying vec2 vu;
void main(){
  vec3 N = normalize(wn), V = normalize(cameraPosition - wp), L = normalize(-wp);
  // relief, from the slope of the height picture
  vec3 T = normalize(cross(vec3(0., 1., 0.), N) + 1e-5), B = cross(N, T); vec2 e = vec2(1. / 1024., 1. / 512.) * .9; vec3 x = texture2D(aux, vu).rgb;
  float hx = texture2D(aux, vu + vec2(e.x, 0.)).r - texture2D(aux, vu - vec2(e.x, 0.)).r;
  float hy = texture2D(aux, vu + vec2(0., e.y)).r - texture2D(aux, vu - vec2(0., e.y)).r;
  vec3 M = normalize(N - bump * (T * hx + B * hy) * (1. - x.g));
  // day, night and a warm line between them
  float flat_ = dot(N, L), d = max(dot(M, L), 0.) * smoothstep(-.06, .16, flat_);
  vec3 sunset = mix(vec3(1.), vec3(1., .5, .26), airy * smoothstep(.34, 0., flat_) * .75);
  // the shadow of its own ring
  if (ring.z > 0.) { float t = -dot(wp - C, ringN) / dot(L, ringN);
    if (t > 0.) { float rr = (length(wp + L * t - C) - ring.x) / (ring.y - ring.x); if (rr > 0. && rr < 1.) d *= 1. - texture2D(strip, vec2(rr, .5)).a * .82 * ring.z; } }
  vec3 base = texture2D(map, vu).rgb, col = pow(base, vec3(1.12)) * d * expo * sunset;
  // sunlight on water
  vec3 R = reflect(-L, M); float day = smoothstep(0., .2, flat_), shine = max(dot(R, V), 0.);
  col += vec3(1., .86, .66) * pow(shine, 60.) * x.g * .55 * day + vec3(1., .9, .75) * pow(shine, 8.) * x.g * .09 * day;
  // lights on the night side, then the air at the edge
  col += glow * x.b * (smoothstep(.12, -.12, flat_) * .95 + .03);
  float f = 1. - max(dot(N, V), 0.); col += air * airy * (pow(f, 2.6) * 1.25 + pow(f, 1.3) * .12) * smoothstep(-.22, .55, flat_);
  col += base * .006; float alpha = 1.; ${OUT} }`;

/** The thin air around a planet. */
export const HALO = `uniform vec3 air, C; uniform float R; varying vec3 wp, wn; varying vec2 vu;
void main(){
  vec3 D = normalize(wp - cameraPosition), o = cameraPosition - C; vec3 n = o - D * dot(o, D);
  float b = length(n) / R, h = max(b - 1., 0.), s = smoothstep(-.35, .7, dot(normalize(n), normalize(-C)));
  float a = (exp(-h * 38.) * .55 + exp(-h * 9.) * .16) * s * smoothstep(.985, 1.003, b) * smoothstep(.24, .1, h);
  gl_FragColor = vec4(air * a, 1.); }`;

/** A ring, with the planet's shadow on it. */
export const RING = `uniform sampler2D strip; uniform vec3 C, c, n; uniform float a, z, R, o; varying vec3 wp, wn; varying vec2 vu;
void main(){
  float t = (length(wp - C) - a) / (z - a); vec4 s = texture2D(strip, vec2(t, .5)); vec3 L = normalize(-wp), q = wp - C;
  float k = dot(q, L), miss = length(q - L * k); float sh = k < 0. ? smoothstep(R * .97, R * 1.03, miss) : 1.;
  vec3 V = normalize(cameraPosition - wp); float same = step(0., dot(V, n) * dot(L, n)), fwd = pow(max(dot(-V, L), 0.), 5.);
  vec3 col = c * s.rgb * (same * 1.05 + (1. - same) * .4 + fwd * .7) * (.03 + .97 * sh); float alpha = s.a * o; ${OUT} }`;

/** The studies: one point of light each, only on the side that faces the camera. */
export const LIGHTS_VERT = `attribute vec3 col; attribute float id; varying vec3 c; varying float a; uniform float px, hot, time, on;
void main(){
  vec4 p = modelMatrix * vec4(position, 1.); vec3 n = normalize(mat3(modelMatrix) * position); float f = dot(n, normalize(cameraPosition - p.xyz));
  a = smoothstep(.02, .3, f) * on; float h = 1. - step(.5, abs(id - hot)); c = pow(col, vec3(.8));
  gl_Position = projectionMatrix * viewMatrix * p; gl_PointSize = px * (15. + 3. * sin(time * 1.3 + id * 2.1) + h * 16.); }`;
export const LIGHTS = `varying vec3 c; varying float a;
void main(){
  float d = length(gl_PointCoord - .5) * 2.; float core = smoothstep(.36, .24, d), g = pow(max(1. - d, 0.), 2.);
  vec3 k = mix(c, vec3(1.), smoothstep(.22, .0, d) * .65); gl_FragColor = vec4(k * max(core, g * .75) * a, core * .95 * a); }`;

export const ORBIT_VERT = "attribute float f; varying float v; void main(){ v = f; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
export const ORBIT = "uniform vec3 c; uniform float o; varying float v; void main(){ gl_FragColor = vec4(mix(c, vec3(1.), .3) * (.07 + v * .5) * o, 1.); }";

export const DUST_VERT = `attribute vec3 col; attribute float sz; varying vec3 c; uniform float px;
void main(){ c = col; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = clamp(sz * px * 30. / -p.z, 1., 9. * px); }`;
export const DUST_FRAG = "varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * pow(max(1. - d, 0.), 1.4), 1.); }";
export const GAS_VERT = "varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
export const GAS = `varying vec2 u; uniform vec3 a, b; uniform float s;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)) + s) * 45758.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float fb(vec2 p){ float v = 0., w = .5; for (int i = 0; i < 6; i++) { v += w * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; w *= .52; } return v; }
void main(){
  float r = length(u); if (r > 1.) discard; float t = r * 5.2 + .15; vec2 q = mat2(cos(t), -sin(t), sin(t), cos(t)) * u;
  float arm = pow(abs(cos(atan(q.y, q.x))), 2.6), c = fb(q * 5. + fb(q * 9.));
  float d = smoothstep(.25, .85, c) * (.25 + arm) * pow(1. - r, 1.5), core = exp(-r * 9.) * .9 + exp(-r * 28.) * 1.6;
  vec3 col = mix(a, b, smoothstep(.02, .55, r + (c - .5) * .3)) * d * 1.05 + mix(vec3(1.), a, .5) * core;
  gl_FragColor = vec4(col * smoothstep(1., .7, r), 1.); }`;
