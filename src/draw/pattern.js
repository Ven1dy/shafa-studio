/* Рисунок дуба для SVG */

export function initPattern() {
  document.body.insertAdjacentHTML(
    'afterbegin',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="txD" width="2600" height="2600" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">${[
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]
      .map(
        ([x, y]) =>
          `<image href="${TEX.D}" width="1301" height="1301" transform="translate(${x < 0 ? 2600 : 0} ${y < 0 ? 2600 : 0}) scale(${x} ${y})"/>`,
      )
      .join('')}</pattern></defs></svg>`,
  );
}
