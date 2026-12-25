/* Поиск детали под указателем */

export let V;
export let Q;

export function initPick() {
  V = window.THREE && new THREE.Vector2();
  Q = window.THREE && new THREE.Raycaster();
}
