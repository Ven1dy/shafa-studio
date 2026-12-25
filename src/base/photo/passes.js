/* Фотокачество: шейдеры сложения кадров и показа среднего */
const VERTEX = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/* Сцена с прямоугольником на весь экран: материал add прибавляет кадр к сумме, show показывает среднее */
export function makeStage() {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    sc = new THREE.Scene();
  const add = new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null } },
    vertexShader: VERTEX,
    fragmentShader:
      'varying vec2 u; uniform sampler2D a, b; void main() { vec3 c = max(texture2D(b, u).rgb, 0.); c = mix(pow(c * .9478672986 + .0521327014, vec3(2.4)), c * .0773993808, vec3(lessThanEqual(c, vec3(.04045)))); gl_FragColor = vec4(texture2D(a, u).rgb + min(c, 8.), 1.); }',
    depthTest: false,
    depthWrite: false,
  });
  const show = new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, n: { value: 1 }, k: { value: 1 } },
    vertexShader: VERTEX,
    fragmentShader:
      'varying vec2 u; uniform sampler2D a; uniform float n, k; void main() { vec3 c = texture2D(a, u).rgb / n; c = mix(pow(c, vec3(.41666)) * 1.055 - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); gl_FragColor = vec4(c, k); }',
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add);
  quad.frustumCulled = false;
  sc.add(quad);
  return { cam, sc, add, show, quad };
}

/* Рисует прямоугольник материалом m в буфер t, null - на экран */
export function pass(R, stage, m, t) {
  stage.quad.material = m;
  const c = R.autoClear;
  R.autoClear = false;
  R.setRenderTarget(t);
  R.render(stage.sc, stage.cam);
  R.setRenderTarget(null);
  R.autoClear = c;
}
