// Names the colour of each series. `color` is a text colour class.
function Legend({ series }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {series.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-2">
          <span aria-hidden="true" className={`size-2.5 rounded-sm bg-current ${color}`} />
          {label}
        </li>
      ))}
    </ul>
  )
}

export default Legend
