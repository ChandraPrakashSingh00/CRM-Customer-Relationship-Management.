import { useId, useState } from 'react'
import Legend from './Legend.jsx'
import { smoothPath } from './path.js'
import { getTicks } from './ticks.js'

const MAX_LABELS = 6
const MAX_SHORT_LABELS = 12
// With more points than this, a dot on each would cover the line.
const MAX_DOTS = 31

// Every chart position is a percentage, so the chart fits any width without measuring.
const centerOf = (index, count) => ((index + 0.5) / count) * 100

function Lines({ series, top }) {
  const gradientId = useId()
  const count = series[0].values.length
  return (
    <>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        {series.map(({ label, color, values }) => {
          const line = smoothPath(
            values.map((value, index) => [centerOf(index, count), 100 - (value / top) * 100]),
          )
          return (
            <g key={label} className={color}>
              {series.length === 1 && (
                <>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.04" />
                  </linearGradient>
                  <path
                    d={`${line}L${centerOf(count - 1, count)} 100L${centerOf(0, count)} 100Z`}
                    fill={`url(#${gradientId})`}
                  />
                </>
              )}
              <path
                d={line}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )
        })}
      </svg>
      {count <= MAX_DOTS &&
        series.flatMap(({ label, color, values }) =>
          values.map((value, index) => (
            <span
              key={`${label}-${index}`}
              aria-hidden="true"
              className={`absolute size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-current ${color}`}
              style={{ left: `${centerOf(index, count)}%`, bottom: `${(value / top) * 100}%` }}
            />
          )),
        )}
    </>
  )
}

function Columns({ series: [{ color, values }], top, active }) {
  return (
    <div aria-hidden="true" className={`absolute inset-0 flex ${color}`}>
      {values.map((value, index) => (
        <div
          key={index}
          className={`flex flex-1 items-end justify-center px-px ${active === index ? 'bg-ink/5' : ''}`}
        >
          <div
            className="w-full max-w-6 rounded-t-sm bg-current"
            style={{ height: `${(value / top) * 100}%` }}
          />
        </div>
      ))}
    </div>
  )
}

function Tooltip({ point, index, count, series, top, format }) {
  const left = centerOf(index, count)
  const highest = Math.max(...series.map(({ values }) => values[index]))
  return (
    <div
      className="pointer-events-none absolute z-10 rounded-md border border-line bg-white px-3 py-2 text-sm whitespace-nowrap text-ink shadow-md"
      // Shifting by its own share of the width keeps it inside the chart at both ends.
      style={{
        left: `${left}%`,
        bottom: `calc(${(highest / top) * 100}% + 0.75rem)`,
        transform: `translateX(-${left}%)`,
      }}
    >
      {point && <p className="text-muted">{point.label}</p>}
      {series.map(({ label, color, values }) => (
        <p key={label} className="flex items-center gap-2">
          {(series.length > 1 || !point) && (
            <span aria-hidden="true" className={`size-2 rounded-full bg-current ${color}`} />
          )}
          <span>
            <strong className="font-semibold">{format(values[index])}</strong> {label}
          </span>
        </p>
      ))}
    </div>
  )
}

// A chart over time, drawn as lines or columns (columns take a single series).
// `points` holds { key, label, axisLabel } from oldest to newest;
// `series` holds { label, color, values } with one value per point.
// `highlightLast` marks the newest point, and writes out its value until another is pointed at.
function TrendChart({
  title,
  showTitle = false,
  kind = 'line',
  highlightLast = false,
  points,
  series,
  format,
  formatAxis = format,
  emptyText,
}) {
  const [active, setActive] = useState(null)
  const count = points.length
  const ticks = getTicks(Math.max(...series.flatMap(({ values }) => values)))
  const top = ticks.at(-1)
  const isEmpty = series.every(({ values }) => values.every((value) => value === 0))

  // Spread out from the newest point, which always keeps its label.
  const isShort = points.every(({ axisLabel }) => axisLabel.length <= 4)
  const labelStep = Math.ceil(count / (isShort ? MAX_SHORT_LABELS : MAX_LABELS))
  const labels = points
    .map(({ key, axisLabel }, index) => ({ key, axisLabel, index, order: count - 1 - index }))
    .filter(({ order }) => order % labelStep === 0)
    .map((label) => ({ ...label, isExtra: (label.order / labelStep) % 2 === 1 }))
  const isCrowded = labels.length > (isShort ? 6 : 4)

  function handleKeyDown(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setActive((index) => Math.min(count - 1, Math.max(0, (index ?? 0) + step)))
  }

  return (
    <figure className="@container flex flex-1 flex-col gap-3">
      {(showTitle || series.length > 1) && (
        <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          {showTitle && <span className="text-sm text-muted">{title}</span>}
          {series.length > 1 && <Legend series={series} />}
        </figcaption>
      )}

      <div className={`grid min-h-52 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[1fr_auto] gap-x-3 ${highlightLast ? 'pt-10' : 'pt-2'}`}>
        <div
          aria-hidden="true"
          className="flex flex-col-reverse justify-between text-right text-xs text-muted tabular-nums"
        >
          {!isEmpty &&
            ticks.map((tick) => (
              <span key={tick} className="flex h-0 items-center justify-end">
                {formatAxis(tick)}
              </span>
            ))}
        </div>

        <div
          role="img"
          aria-label={
            isEmpty
              ? `${title}: ${emptyText}`
              : `${title}. Use the left and right arrow keys to read each value.`
          }
          tabIndex={isEmpty ? undefined : 0}
          onKeyDown={handleKeyDown}
          onFocus={() => setActive((index) => index ?? count - 1)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="relative"
        >
          <div className="absolute inset-0 flex flex-col justify-between">
            {ticks.map((tick) => (
              <div key={tick} className="h-0 border-t border-line" />
            ))}
          </div>
          {kind === 'line' &&
            !isEmpty &&
            labels.map(({ key, index }) => (
              <div
                key={key}
                className="absolute inset-y-0 border-l border-line/70"
                style={{ left: `${centerOf(index, count)}%` }}
              />
            ))}

          {isEmpty ? (
            <p
              className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-muted"
            >
              {emptyText}
            </p>
          ) : (
            <>
              {kind === 'line' && active !== null && (
                <div
                  className="absolute inset-y-0 w-px bg-muted/40"
                  style={{ left: `${centerOf(active, count)}%` }}
                />
              )}
              {kind === 'line' ? (
                <Lines series={series} top={top} />
              ) : (
                <Columns series={series} top={top} active={active} />
              )}
              {kind === 'line' &&
                series.map(({ label, color, values }) => {
                  const index = active ?? count - 1
                  return (
                    <span
                      key={label}
                      className={`absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-current ring-2 ring-white ${color}`}
                      style={{
                        left: `${centerOf(index, count)}%`,
                        bottom: `${(values[index] / top) * 100}%`,
                      }}
                    />
                  )
                })}

              {/* Full-height strips, so a value shows without hitting the line itself. */}
              <div className="absolute inset-0 flex">
                {points.map(({ key }, index) => (
                  <div key={key} onPointerEnter={() => setActive(index)} className="flex-1" />
                ))}
              </div>
              {(active !== null || highlightLast) && (
                <Tooltip
                  point={active !== null && points[active]}
                  index={active ?? count - 1}
                  count={count}
                  series={series}
                  top={top}
                  format={format}
                />
              )}
            </>
          )}
        </div>

        <div aria-hidden="true" className="relative col-start-2 mt-2 h-5 text-xs leading-5 text-muted">
          {labels.map(({ key, axisLabel, index, isExtra }) => (
            <span
              key={key}
              className={`absolute whitespace-nowrap ${isCrowded && isExtra ? '@max-sm:hidden' : ''} ${
                highlightLast && index === count - 1
                  ? 'rounded-full bg-brand-gradient px-2 font-semibold text-white'
                  : ''
              }`}
              // Narrow columns leave no room to centre the last label, so it ends with the chart.
              style={
                index === count - 1 && count > MAX_SHORT_LABELS
                  ? { right: 0 }
                  : { left: `${centerOf(index, count)}%`, transform: 'translateX(-50%)' }
              }
            >
              {axisLabel}
            </span>
          ))}
        </div>
      </div>

      {/* A table ignores the tiny sr-only size, so its wrapper is the hidden part. */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Period</th>
              {series.map(({ label }) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.map(({ key, label }, index) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                {series.map(({ label: name, values }) => (
                  <td key={name}>{format(values[index])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

export default TrendChart
