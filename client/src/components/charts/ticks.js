// Round, whole-number axis steps from 0 to just above the largest value.
export function getTicks(largest) {
  const roughStep = Math.max(1, largest / 4)
  const power = 10 ** Math.floor(Math.log10(roughStep))
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((size) => size >= roughStep)
  const count = Math.max(1, Math.ceil(largest / step))
  return Array.from({ length: count + 1 }, (_, index) => index * step)
}
