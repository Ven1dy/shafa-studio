/* Фотокачество: буферы кадра и суммы кадров */

/* Освобождает буферы, размер сбрасывается */
export function freeTargets(state) {
  if (!state.frame) return;
  state.frame.dispose();
  state.sum.forEach(s => s.dispose());
  state.frame = state.sum = null;
  state.width = state.height = 0;
}

/* Буферы размером w x h пикселей; при прежнем размере остаются прежние */
export function sizeTargets(state, w, h) {
  if (w === state.width && h === state.height && state.frame) return;
  freeTargets(state);
  state.width = w;
  state.height = h;
  const p = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    generateMipmaps: false,
  };
  state.frame = new THREE.WebGLRenderTarget(
    w,
    h,
    Object.assign({ encoding: THREE.sRGBEncoding, type: THREE.HalfFloatType }, p),
  );
  state.sum = [0, 1].map(
    () => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, p)),
  );
}
