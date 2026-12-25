/* Фотокачество: пока камера стоит, складывается много кадров с разным положением света. Дает мягкие тени, затенение в углах и гладкие края. */
// яркость складывается в линейном виде, поэтому пересвеченные места не теряются
import { makeStage, pass } from './passes.js';
import { freeTargets, sizeTargets } from './targets.js';

/* Число 0..1 из цифр номера i в системе счисления base, записанных в обратном порядке: сдвиг камеры без повторов */
function fraction(i, base) {
  let f = 1,
    r = 0;
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
}

/* Один кадр: сдвиг камеры меньше пикселя и новое положение света, кадр прибавляется к сумме */
function addSample(R, o, C, state, stage) {
  C.setViewOffset(
    state.width,
    state.height,
    fraction(state.count + 1, 2) - 0.5,
    fraction(state.count + 1, 3) - 0.5,
    state.width,
    state.height,
  );
  const back = o.light(state.count);
  try {
    o.shoot(state.frame);
  } finally {
    back();
    C.clearViewOffset();
    R.setRenderTarget(null);
  }
  if (!state.count) {
    R.setRenderTarget(state.sum[1 - state.current]);
    const c = R.getClearColor(new THREE.Color()).clone(),
      a = R.getClearAlpha();
    R.setClearColor(0, 0);
    R.clear();
    R.setClearColor(c, a);
    R.setRenderTarget(null);
  }
  stage.add.uniforms.a.value = state.sum[1 - state.current].texture;
  stage.add.uniforms.b.value = state.frame.texture;
  pass(R, stage, stage.add, state.sum[state.current]);
  state.current = 1 - state.current;
  state.count++;
}

export const Photo = (R, o) => {
  const gl = R.getContext(),
    ok =
      R.capabilities.isWebGL2 &&
      (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  if (!ok) return null;
  const state = {
      width: 0, // размер буферов, пиксели
      height: 0,
      frame: null, // буфер одного кадра
      sum: null, // два буфера суммы: следующий кадр читает один и пишет в другой
      count: 0, // число сложенных кадров
      current: 0, // номер буфера суммы, в который пишет следующий кадр
    },
    stage = makeStage();
  return {
    free: () => freeTargets(state),
    get n() {
      return state.count;
    },
    begin(w, h) {
      sizeTargets(state, Math.round(w), Math.round(h));
      state.count = 0;
    },
    sample(C) {
      addSample(R, o, C, state, stage);
    },
    present(k) {
      stage.show.uniforms.a.value = state.sum[1 - state.current].texture;
      stage.show.uniforms.n.value = state.count;
      stage.show.uniforms.k.value = k;
      pass(R, stage, stage.show, null);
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
