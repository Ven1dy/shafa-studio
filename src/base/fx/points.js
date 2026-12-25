/* Частицы: искры и опилки */

/* Светящиеся частицы: список собирается заново в каждом кадре, поэтому перемотка точная */
export function points(n) {
  const g = new THREE.BufferGeometry(),
    P = new Float32Array(n * 3),
    K = new Float32Array(n * 3),
    Z = new Float32Array(n),
    U = { uS: { value: 1 } };
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('aC', new THREE.BufferAttribute(K, 3));
  g.setAttribute('aS', new THREE.BufferAttribute(Z, 1));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'attribute vec3 aC; attribute float aS; uniform float uS; varying vec3 vC; void main() { vC = aC; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(aS * uS / -p.z, 420.); }',
      fragmentShader:
        'varying vec3 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = max(0., 1. - d); gl_FragColor = vec4(vC * (a * a * .55 + pow(a, 8.) * 1.4), 1.); }',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  let i = 0;
  return {
    m,
    begin() {
      i = 0;
    },
    add(x, y, z, s, r, gg, b) {
      if (i >= n) return;
      P[i * 3] = x;
      P[i * 3 + 1] = y;
      P[i * 3 + 2] = z;
      K[i * 3] = r;
      K[i * 3 + 1] = gg;
      K[i * 3 + 2] = b;
      Z[i++] = s;
    },
    end(R, C) {
      g.setDrawRange(0, i);
      for (const k in g.attributes) g.attributes[k].needsUpdate = true;
      U.uS.value = R.domElement.height / (2 * Math.tan((C.fov * Math.PI) / 360));
      m.visible = i > 0;
    },
  };
}
