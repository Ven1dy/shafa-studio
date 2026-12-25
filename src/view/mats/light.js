/* Свет сцены и отражения */

/* Отражения: светлая комната с окном и лампой */
export function reflections(R, M) {
  // отражения: светлая комната с окном и лампой
  const env = new THREE.Scene(),
    box = (c, k, s, p) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(...s),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.BackSide }),
      );
      m.position.set(...p);
      env.add(m);
    };
  box(0xffffff, 0.62, [10, 6, 10], [0, 0, 0]);
  const lampP = (k, w, h, p, r) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(1, 0.98, 0.95).multiplyScalar(k),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...p);
    m.rotation.set(...r);
    env.add(m);
  };
  lampP(5, 4, 2, [1, 0.6, 4.8], [0, 0, 0]);
  lampP(3, 3, 3, [0, 2.9, 0], [Math.PI / 2, 0, 0]);
  const fl = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.26, 0.22), side: THREE.DoubleSide }),
  );
  fl.position.y = -2.9;
  fl.rotation.x = Math.PI / 2;
  env.add(fl);
  const pm = new THREE.PMREMGenerator(R);
  M.env = pm.fromScene(env, 0.03).texture;
  pm.dispose();
}

export function setup(R, S, M, w) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd0c8c0, 0.2);
  R.outputEncoding = THREE.sRGBEncoding;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  S.environment = M.env;
  S.add(hemi);
  const sun = new THREE.DirectionalLight(0xfffaf4, 0.3);
  sun.position.set(3900, 3800, 4600);
  sun.target.position.set(700, 900, 300);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 500, far: 15000 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 5;
  S.add(sun, sun.target);
  return { sun, hemi };
}
