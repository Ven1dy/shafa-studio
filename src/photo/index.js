/* Фотокачество: пока камера стоит, складывается много кадров с разным положением света. Дает мягкие тени, затенение в углах и гладкие края. */
// яркость складывается в линейном виде, поэтому пересвеченные места не теряются
export const Photo = (R, o) => {
  const gl = R.getContext(),
    ok =
      R.capabilities.isWebGL2 &&
      (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  if (!ok) return null;
  let W = 0,
    H = 0,
    fr = null,
    sum = null,
    n = 0,
    cur = 0;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    sc = new THREE.Scene(),
    vs = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const add = new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null } },
    vertexShader: vs,
    fragmentShader:
      'varying vec2 u; uniform sampler2D a, b; void main() { vec3 c = max(texture2D(b, u).rgb, 0.); c = mix(pow(c * .9478672986 + .0521327014, vec3(2.4)), c * .0773993808, vec3(lessThanEqual(c, vec3(.04045)))); gl_FragColor = vec4(texture2D(a, u).rgb + min(c, 8.), 1.); }',
    depthTest: false,
    depthWrite: false,
  });
  const show = new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, n: { value: 1 }, k: { value: 1 } },
    vertexShader: vs,
    fragmentShader:
      'varying vec2 u; uniform sampler2D a; uniform float n, k; void main() { vec3 c = texture2D(a, u).rgb / n; c = mix(pow(c, vec3(.41666)) * 1.055 - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); gl_FragColor = vec4(c, k); }',
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add);
  quad.frustumCulled = false;
  sc.add(quad);
  const half = i => {
      let f = 1,
        r = 0;
      while (i > 0) {
        f /= 2;
        r += f * (i % 2);
        i = Math.floor(i / 2);
      }
      return r;
    },
    tri = i => {
      let f = 1,
        r = 0;
      while (i > 0) {
        f /= 3;
        r += f * (i % 3);
        i = Math.floor(i / 3);
      }
      return r;
    };
  function free() {
    if (!fr) return;
    fr.dispose();
    sum.forEach(s => s.dispose());
    fr = sum = null;
    W = H = 0;
  }
  function size(w, h) {
    if (w === W && h === H && fr) return;
    free();
    W = w;
    H = h;
    const p = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      generateMipmaps: false,
    };
    fr = new THREE.WebGLRenderTarget(
      w,
      h,
      Object.assign({ encoding: THREE.sRGBEncoding, type: THREE.HalfFloatType }, p),
    );
    sum = [0, 1].map(
      () => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, p)),
    );
  }
  const pass = (m, t) => {
    quad.material = m;
    const c = R.autoClear;
    R.autoClear = false;
    R.setRenderTarget(t);
    R.render(sc, cam);
    R.setRenderTarget(null);
    R.autoClear = c;
  };
  return {
    free,
    get n() {
      return n;
    },
    begin(w, h) {
      size(Math.round(w), Math.round(h));
      n = 0;
    },
    // один кадр: сдвиг камеры меньше пикселя и новое положение света
    sample(C) {
      C.setViewOffset(W, H, half(n + 1) - 0.5, tri(n + 1) - 0.5, W, H);
      const back = o.light(n);
      try {
        o.shoot(fr);
      } finally {
        back();
        C.clearViewOffset();
        R.setRenderTarget(null);
      }
      if (!n) {
        R.setRenderTarget(sum[1 - cur]);
        const c = R.getClearColor(new THREE.Color()).clone(),
          a = R.getClearAlpha();
        R.setClearColor(0, 0);
        R.clear();
        R.setClearColor(c, a);
        R.setRenderTarget(null);
      }
      add.uniforms.a.value = sum[1 - cur].texture;
      add.uniforms.b.value = fr.texture;
      pass(add, sum[cur]);
      cur = 1 - cur;
      n++;
    },
    present(k) {
      show.uniforms.a.value = sum[1 - cur].texture;
      show.uniforms.n.value = n;
      show.uniforms.k.value = k;
      pass(show, null);
    },
  };
};
/* Равномерные направления света: дробные части кратных двух иррациональных чисел */
Photo.dir = i => {
  const a = (0.5 + i * 0.7548776662) % 1,
    b = (0.5 + i * 0.569840291) % 1,
    y = 1 - 2 * a,
    r = Math.sqrt(1 - y * y),
    f = 2 * Math.PI * b;
  return [r * Math.cos(f), y, r * Math.sin(f), a, b];
};
Photo.K = { env: 0.72, dome: 1.95 }; // доля фона, которую заменяет купол, и сила купола
