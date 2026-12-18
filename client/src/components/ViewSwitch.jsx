// Switches a page between its views. `views` holds { value, label, icon }.
function ViewSwitch({ views, value: view, onChange }) {
  return (
    <div role="group" aria-label="View" className="flex rounded-full border border-line bg-white p-1">
      {views.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className="flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium text-muted hover:text-ink aria-pressed:bg-brand-gradient aria-pressed:font-semibold aria-pressed:text-white"
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </button>
      ))}
    </div>
  )
}

export default ViewSwitch
