// The name is always written next to the initials, so screen readers skip them.
function Avatar({ name, className = 'size-9 text-sm' }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase()

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-brand-soft font-semibold text-brand-ink ${className}`}
    >
      {initials}
    </span>
  )
}

export default Avatar
