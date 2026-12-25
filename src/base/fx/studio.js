/* Студийный пол, кольцо и контровой свет */

/* Текстура пола: светлое пятно в центре, к краю темнее */
function floorTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d'),
    l = x.createRadialGradient(256, 256, 0, 256, 256, 256);
  l.addColorStop(0, '#55585d');
  l.addColorStop(0.3, '#393b3f');
  l.addColorStop(0.68, '#1f2022');
  l.addColorStop(1, '#151617');
  x.fillStyle = l;
  x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

/* Круглый пол fl с текстурой t и приемник тени sh над ним, радиус R0 */
function floorMeshes(t, R0) {
  const fl = new THREE.Mesh(
      new THREE.CircleGeometry(R0, 72),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.8 }),
    ),
    sh = new THREE.Mesh(new THREE.CircleGeometry(R0, 48), new THREE.ShadowMaterial({ opacity: 0.38 }));
  fl.rotation.x = sh.rotation.x = -Math.PI / 2;
  fl.position.set(825, -4, 100);
  sh.position.set(825, -3, 100);
  sh.receiveShadow = true;
  fl.renderOrder = -3;
  sh.renderOrder = -2;
  return { fl, sh };
}

/* Светящееся кольцо на полу: радиус 1, размер задает scale */
function ringMesh() {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 1, 96),
    new THREE.MeshBasicMaterial({
      color: 0xffb765,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(825, 4, -200);
  ring.visible = false;
  return ring;
}

/* Контровой свет: холодный сзади слева, теплый сзади справа; источники есть всегда, меняется только сила */
function rimLights(S) {
  return [
    [0x9cc4ff, -4200, 3600, -5200],
    [0xffb067, 6500, 2600, -3800],
  ].map(q => {
    const d = new THREE.DirectionalLight(q[0], 0);
    d.position.set(q[1], q[2], q[3]);
    d.target.position.set(825, 1000, 0);
    S.add(d, d.target);
    return d;
  });
}

/* Темная студия: круглый пол с подсветкой, тень и кольцо */
export function studio(S, r) {
  const g = new THREE.Group(),
    { fl, sh } = floorMeshes(floorTexture(), r || 9500);
  g.add(fl, sh);
  const ring = ringMesh();
  g.add(ring);
  g.visible = false;
  S.add(g);
  const rl = rimLights(S);
  return {
    g,
    glass(k) {
      fl.material.opacity = 1 - 0.2 * k;
    },
    light(k) {
      rl[0].intensity = 0.9 * k;
      rl[1].intensity = 0.75 * k;
    },
    ring(k) {
      ring.visible = k > 0 && k < 1;
      if (ring.visible) {
        ring.scale.setScalar(300 + 6200 * (1 - (1 - k) ** 2));
        ring.material.opacity = 0.5 * (1 - k) ** 1.6;
      }
    },
  };
}
