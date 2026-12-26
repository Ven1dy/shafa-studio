/* Прямые лучи солнца через окно: источник света, невидимая стена с проемом, вид окна */
import { Sun } from '../../../core/sun/index.js';
import { LT, DS } from '../render/materials.js';
import { S } from '../render/stage.js';
import { state } from '../state.js';

const FAR = 26000; // от солнца до середины комнаты, стена с проемом должна помещаться между ними при любом угле
const POST = 60; // ширина рамы и средней стойки

let beam;
let wall;
let solid;
let sight;
let glass;
let room = null; // комната, для которой построены стена и окно

const box = (x0, x1, y0, y1, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 60), solid);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + 40);
  m.castShadow = true;
  wall.add(m);
};

/* Плоскость на стене, видна только из комнаты: снаружи через нее смотрит камера */
const flat = (x0, x1, y0, y1, z, material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), material);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
  m.rotation.y = Math.PI;
  sight.add(m);
};

/* Стена и окно строятся заново вместе с комнатой */
export function fitWindow() {
  if (room === state.rm) return;
  room = state.rm;
  const { x0, x1, y0, y1, z } = Sun.opening(state.b),
    big = 40000,
    mid = (x0 + x1) / 2;
  wall.children.forEach(m => m.geometry.dispose());
  wall.clear();
  box(-big, x0, -big, big, z);
  box(x1, big, -big, big, z);
  box(x0, x1, -big, y0, z);
  box(x0, x1, y1, big, z);
  box(mid - POST / 2, mid + POST / 2, y0, y1, z);
  // прежние плоскости освобождены вместе с комнатой в rebuild()
  sight = new THREE.Group();
  glass = new THREE.MeshBasicMaterial({ transparent: true });
  flat(x0, x1, y0, y1, z - 6, glass);
  for (const x of [x0, mid - POST / 2, x1 - POST]) flat(x, x + POST, y0, y1, z - 12, DS.M.white);
  for (const y of [y0, y1 - POST]) flat(x0, x1, y, y + POST, z - 12, DS.M.white);
  state.rm.all.add(sight);
}

/* Лучи направляются на середину комнаты. При растворении комнаты стена с проемом отключается, свет в этот момент нулевой */
export function aim(light, eve) {
  beam.visible = !!light;
  if (sight) sight.visible = !!light;
  if (!light) return;
  beam.color.setRGB(...light.rays);
  beam.position
    .set(...light.dir)
    .multiplyScalar(FAR)
    .add(beam.target.position);
  // в студии фасады уже освещены контровым светом, полная сила дает белое пятно
  beam.intensity = (state.dis < 0.5 ? 0.42 : 0.15) * light.beam * (1 - eve) * Math.abs(1 - 2 * state.dis);
  const day = 1 - 0.93 * eve;
  glass.color.setRGB(0.8 * light.sky[0] * day, 0.9 * light.sky[1] * day, light.sky[2] * day);
}

/* Сдвиг солнца для кадра фотокачества: мягкий край тени. Возвращает функцию, которая ставит солнце на место */
export function shakeBeam(d) {
  if (!beam.visible) return () => {};
  const was = beam.position.clone();
  beam.position.x += (d[3] - 0.5) * 420;
  beam.position.y += (d[4] - 0.5) * 420;
  return () => beam.position.copy(was);
}

export function initBeam() {
  solid = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  wall = new THREE.Group();
  wall.visible = false;
  beam = new THREE.DirectionalLight(0xffffff, 0);
  beam.visible = false;
  beam.castShadow = true;
  beam.target.position.set(1450, 1250, 900);
  beam.shadow.mapSize.set(2048, 2048);
  Object.assign(beam.shadow.camera, { left: -3400, right: 3400, top: 3400, bottom: -3400, near: 100, far: 31000 });
  beam.shadow.bias = -0.0002;
  beam.shadow.normalBias = 6;
  S.add(wall, beam, beam.target);
  // стена с проемом дает тень только от солнца: перед картой теней общего света она скрывается
  for (const [light, on] of [
    [LT.sun, () => false],
    [beam, () => state.dis < 0.5],
  ]) {
    const update = light.shadow.updateMatrices;
    light.shadow.updateMatrices = function (l) {
      wall.visible = on();
      update.call(this, l);
    };
  }
}
