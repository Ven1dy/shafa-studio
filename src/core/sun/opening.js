/* Окно напротив шкафа и место, куда через него попадает солнце */

/* Проем в стене z = LP по центру комнаты, размеры на глаз. b - результат WC.build */
export const opening = b => {
  const middle = (b.W + 1250) / 2; // ширина комнаты, как в view/mats/room.js
  return { x0: middle - 900, x1: middle + 900, y0: 800, y1: 2300, z: b.LP };
};

/* Куда попадают лучи: 'night' за горизонтом, 'away' мимо окна, 'front' на фасады, 'room' только в комнату */
export function reach(light, hole, b) {
  if (light.alt <= 0) return 'night';
  if (light.beam < 0.02) return 'away';
  const [x, y, z] = light.dir,
    dx = (-x * hole.z) / z,
    dy = (-y * hole.z) / z,
    on = Math.min(b.W, hole.x1 + dx) - Math.max(0, hole.x0 + dx) > 50 && hole.y1 + dy > 100;
  return on ? 'front' : 'room';
}
