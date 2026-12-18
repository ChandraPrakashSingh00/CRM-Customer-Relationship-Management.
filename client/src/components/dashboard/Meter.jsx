// A thin bar showing a share between 0 and 1. The figure is always written next to it.
function Meter({ value, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`h-2 overflow-hidden rounded-full bg-success/15 ${className}`}
    >
      <div
        className="h-full rounded-full bg-success"
        style={{ width: `${value * 100}%` }}
      />
    </div>
  )
}

export default Meter
