import { Link } from 'react-router-dom'
import { numberFormat, percentFormat } from '../../utils/format.js'

// One bar per row, filled by its share of the total; each row links to the leads it counts.
function BarList({ rows, total }) {
  return (
    <ul className="-my-1 flex flex-1 flex-col">
      {rows.map(({ label, count, to, barClass }) => (
        // Rows share any spare height, so the list fills a panel next to a taller one.
        <li key={label} className="max-h-20 grow">
          <Link
            to={to}
            className="-mx-2 grid h-full grid-cols-[6.5rem_1fr_auto] items-center gap-3 rounded-md px-2 py-2.5 text-sm hover:bg-page"
          >
            <span>{label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-ink/8">
              <span
                className={`block h-full rounded-full ${barClass}`}
                style={{ width: `${(count / total) * 100}%` }}
              />
            </span>
            <span className="flex tabular-nums">
              <span className="min-w-6 text-right font-semibold">{numberFormat.format(count)}</span>
              <span className="w-12 text-right text-muted">
                {percentFormat.format(count / total)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default BarList
