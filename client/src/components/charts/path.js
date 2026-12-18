// A smooth SVG path through points with evenly spaced x values. It never rises above or
// falls below the points next to it, so the curve shows no values that are not in the data.
export function smoothPath(points) {
  if (points.length === 0) return ''
  const slopes = points
    .slice(1)
    .map(([x, y], index) => (y - points[index][1]) / (x - points[index][0]))
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1] ?? slopes[index] ?? 0
    const after = slopes[index] ?? before
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })

  const round = (value) => Number(value.toFixed(3))
  const curves = points.slice(1).map(([x, y], index) => {
    const [fromX, fromY] = points[index]
    const third = (x - fromX) / 3
    return `C${[
      fromX + third,
      fromY + tangents[index] * third,
      x - third,
      y - tangents[index + 1] * third,
      x,
      y,
    ]
      .map(round)
      .join(' ')}`
  })
  return `M${points[0].map(round).join(' ')}${curves.join('')}`
}
