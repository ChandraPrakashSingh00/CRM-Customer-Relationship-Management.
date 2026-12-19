import { numberFormat } from '../../utils/format.js'

const GAP = 1.2

// Shares of a total as a ring, with the total in the middle. The figures are listed next to it,
// so the ring itself is hidden from screen readers. `color` is a text colour class.
function Donut({ segments, total, label, className = '' }) {
  const shown = segments.filter(({ count }) => count > 0)
  const gap = shown.length > 1 ? GAP : 0
  const arcs = shown.map((segment, index) => ({
    ...segment,
    start: shown.slice(0, index).reduce((sum, { count }) => sum + (count / total) * 100, 0),
    // Even a tiny share stays visible.
    length: Math.max((segment.count / total) * 100 - gap, 0.6),
  }))

  return (
    <div aria-hidden="true" className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        {arcs.map(({ key, color, start, length }) => (
          <circle
            key={key}
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="currentColor"
            strokeWidth="17"
            pathLength="100"
            strokeDasharray={`${length} ${100 - length}`}
            strokeDashoffset={-(start + gap / 2)}
            className={color}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl leading-none font-bold">{numberFormat.format(total)}</span>
        <span className="mt-1 text-sm">{label}</span>
      </div>
    </div>
  )
}

export default Donut
