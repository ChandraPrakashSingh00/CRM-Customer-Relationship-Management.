import Legend from './Legend.jsx'

// A table whose middle column draws the figures of each row as horizontal bars.
// Where there is little room, the bars move below the name.
// `rows` holds { key, name, values, note }; `series` holds { label, color } for the values.
function ComparisonBars({ heading, series, rows, noteHeading, format }) {
  const largest = Math.max(1, ...rows.flatMap(({ values }) => values))

  return (
    <div className="@container">
      <table className="w-full text-sm @max-sm:block">
        <thead className="@max-sm:block">
          <tr className="text-left text-muted @max-sm:grid @max-sm:grid-cols-[1fr_auto] [&>th]:pb-3 [&>th]:align-bottom [&>th]:font-medium">
            <th scope="col">{heading}</th>
            <th scope="col" className="@max-sm:order-last @max-sm:col-span-2 @sm:w-full @sm:px-4">
              <Legend series={series} />
            </th>
            <th scope="col" className="text-right">
              {noteHeading}
            </th>
          </tr>
        </thead>
        <tbody className="@max-sm:block">
          {rows.map(({ key, name, values, note }) => (
            <tr key={key} className="border-t border-line @max-sm:grid @max-sm:grid-cols-[1fr_auto] @max-sm:py-2.5 @sm:[&>*]:py-2.5">
              <th scope="row" className="text-left font-medium wrap-anywhere @sm:max-w-32 @sm:min-w-24">
                {name}
              </th>
              <td className="@max-sm:order-last @max-sm:col-span-2 @sm:px-4">
                {values.map((value, index) => (
                  <div key={series[index].label} className="flex items-center gap-2">
                    {/* Leaves room for the figure after the longest bar. */}
                    <span
                      aria-hidden="true"
                      className={`h-2.5 rounded-r-sm bg-current ${series[index].color}`}
                      style={{ width: `calc((100% - 3rem) * ${value / largest})` }}
                    />
                    <span className="leading-5 tabular-nums">
                      <span className="sr-only">{series[index].label}: </span>
                      {format(value)}
                    </span>
                  </div>
                ))}
              </td>
              <td className="text-right font-medium whitespace-nowrap tabular-nums">{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ComparisonBars
