/* Материалы three.js и отражения комнаты */
import { keepHome } from './dress.js';
import { canvas, TILE, got, img } from './images.js';
import { reflections } from './light.js';

const cap = s => {
  s.fragmentShader = s.fragmentShader.replace(
    '#include <dithering_fragment>',
    '#include <dithering_fragment>\nif (!gl_FrontFacing) gl_FragColor = vec4(.80, .67, .50, 1.);',
  );
};

/* Мелкая шагрень поверхности PE */
function grainTexture(aniso) {
  // мелкая шагрень поверхности PE
  const pe = new THREE.CanvasTexture(
    canvas(256, (g, n) => {
      const d = g.createImageData(n, n);
      let s = 9;
      for (let i = 0; i < n * n; i++) {
        s = (s * 16807) % 2147483647;
        const v = 110 + (s % 60);
        d.data.set([v, v, v, 255], i * 4);
      }
      g.putImageData(d, 0, 0);
      g.globalAlpha = 0.5;
      for (let k = 0; k < 3; k++) g.drawImage(g.canvas, 1, 1);
    }),
  );
  pe.wrapS = pe.wrapT = THREE.RepeatWrapping;
  pe.repeat.set(TILE / 90, TILE / 90);
  pe.anisotropy = aniso;
  return pe;
}

export function make(R, redraw) {
  const aniso = Math.min(8, R.capabilities.getMaxAnisotropy()),
    col = h => new THREE.Color(h).convertSRGBToLinear();
  const photo = (k, wrap, sx, sy) => {
    const t = new THREE.Texture();
    t.wrapS = t.wrapT = wrap;
    t.anisotropy = aniso;
    t.encoding = THREE.sRGBEncoding;
    t.repeat.set(sx || 1, sy || 1);
    const set = i => {
      t.image = i;
      t.needsUpdate = true;
    };
    if (got[k]) set(got[k]);
    else
      img(k).then(i => {
        set(i);
        redraw();
      });
    return t;
  };
  const pe = grainTexture(aniso);
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ metalness: 0, roughness: 0.6 }, o));
  const oak = photo('D', THREE.MirroredRepeatWrapping);
  const M = {
    F: std({ color: col(0xecddc8), roughness: 0.5, bumpMap: pe, bumpScale: 0.25 }),
    B: std({ color: col(0x707070), roughness: 0.55, bumpMap: pe, bumpScale: 0.25 }),
    D: std({ map: oak, bumpMap: oak, bumpScale: 1.2, roughness: 0.62 }),
    H: std({ color: col(0x7a7a7a), roughness: 0.85 }),
    black: std({ color: col(0x1b1a19), roughness: 0.45 }),
    steel: std({ color: col(0xc4c6c8), roughness: 0.25, metalness: 0.9 }),
    white: std({ color: col(0xf4f3f0), roughness: 0.4 }),
    wall: std({ color: col(0xd9d5cc), roughness: 0.95 }),
    door: std({ color: col(0xdedbd0), roughness: 0.6 }),
    cloth: std({ color: col(0xe9e6e0), roughness: 1 }),
    floor: std({ map: photo('floor', THREE.RepeatWrapping), roughness: 0.5 }),
    ceil: std({ map: photo('concrete', THREE.RepeatWrapping), roughness: 0.95 }),
  };
  // на разрезе внутренняя сторона коробки закрашивается цветом стружки, срез выглядит сплошным
  for (const k of ['F', 'B', 'D', 'H']) M[k].onBeforeCompile = cap;
  ['8f9d8c', 'cdbda6', '66727f', 'a8644f', 'e8e2d6', '454d58', 'b7a4ab', '7f6d5c'].forEach(
    (h, i) => (M['t' + i] = std({ color: col('#' + h), roughness: 0.97 })),
  );
  for (const k in M) M[k].envMapIntensity = 0.46;
  M.steel.envMapIntensity = 0.9;
  M.ceil.envMapIntensity = 0.8;
  reflections(R, M);
  keepHome(M, redraw);
  return M;
}
