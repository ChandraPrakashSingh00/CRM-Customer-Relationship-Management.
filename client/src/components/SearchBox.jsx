import { useEffect, useRef, useState } from 'react'

// Text box that reports its value shortly after typing stops.
function SearchBox({ value, onChange, ...inputProps }) {
  const [text, setText] = useState(value)
  const [lastValue, setLastValue] = useState(value)
  const timer = useRef(null)

  // Follow changes made elsewhere, such as "Clear filters" or the back button.
  if (value !== lastValue) {
    setLastValue(value)
    if (value !== text.trim()) setText(value)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleChange(event) {
    const next = event.target.value
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onChange(next.trim()), 300)
  }

  return <input {...inputProps} type="search" value={text} onChange={handleChange} />
}

export default SearchBox
