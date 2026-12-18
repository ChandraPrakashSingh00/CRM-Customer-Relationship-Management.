import { useId } from 'react'
import { smoothPath } from './path.js'

// A small line without axes, next to the figure it leads up to. `color` is a text colour class.
function Sparkline({ values, color, className = '' }) {
  const gradientId = useId()
  const top = Math.max(...values) || 1
  const last = values.length - 1
  const points = values.map((value, index) => [(index / last) * 100, 100 - (value / top) * 100])
  const line = smoothPath(points)

  return (
    <div aria-hidden="true" className={`relative ${color} ${className}`}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.3" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <path d={`${line}L100 100L0 100Z`} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute left-full size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
        style={{ top: `${points[last][1]}%` }}
      />
    </div>
  )
}

export default Sparkline
