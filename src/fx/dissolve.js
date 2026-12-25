/* Растворение комнаты */
import { cl } from './math.js';

/* Комната растворяется волной от шкафа: копии материалов с отсечением по шуму */
export function dissolve(M) {
  const U = { uD: { value: 0 } },
    out = Object.assign({}, M),
    mats = [];
  const f = s => {
    s.uniforms.uD = U.uD;
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 vWp;\nvoid main() {')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        'void main() {',
        `varying vec3 vWp; uniform float uD;
float hh(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
void main() { float dE = 1.;
if (uD > .001) { float w = length(vWp - vec3(825., 1200., -200.)) / 4600. * .62 + (nn(vWp * .0042) * .6 + nn(vWp * .021) * .4) * .38; dE = w - uD * 1.12; if (dE < 0.) discard; }`,
      )
      .replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\nif (dE < .05) { float g = 1. - dE / .05; gl_FragColor.rgb += vec3(1., .52, .16) * g * g * 1.5; }',
      );
  };
  for (const k of ['wall', 'door', 'cloth', 'floor', 'ceil', 'white', 'black']) {
    out[k] = M[k].clone();
    out[k].onBeforeCompile = f;
    mats.push(k);
  }
  return {
    M: out,
    mats,
    set(rm, d) {
      U.uD.value = d;
      rm.all.visible = d < 0.999;
      rm.all.traverse(o => {
        const m = o.material;
        if (m && m.isMeshBasicMaterial && m.transparent) {
          if (m.userData.o === undefined) m.userData.o = m.opacity;
          m.opacity = m.userData.o * (1 - cl(d * 2.2));
        }
      });
    },
  };
}
