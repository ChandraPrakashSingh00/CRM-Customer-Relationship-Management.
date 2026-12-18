import { useId } from 'react'

// The customer at the centre of the "C". The person takes the text colour.
// Also saved as public/favicon.svg, and together with the letters as public/logo.svg.
export function LogoMark({ className }) {
  const gradientId = useId()
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffb01f" />
        <stop offset="1" stopColor="#f26200" />
      </linearGradient>
      <path
        d="M49.7 49.7A25 25 0 1 1 49.7 14.3"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <g fill="#f26200">
        <circle cx="57" cy="26" r="3" />
        <circle cx="57" cy="38" r="3" />
      </g>
      <g fill="currentColor">
        <circle cx="32" cy="24.5" r="7" />
        <path d="M18.5 45a13.5 11.5 0 0 1 27 0z" />
      </g>
    </svg>
  )
}

export function LogoLetters({ className }) {
  return (
    <svg viewBox="0 0 76 24" aria-hidden="true" fill="currentColor" className={className}>
      <path
        d="M18.77 4.99A9.75 9.75 0 1 0 18.77 19.01"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
      />
      <path
        fillRule="evenodd"
        d="M25 24V0h8.9a8 8 0 0 1 3 15.4L43.5 24H38l-6-8h-2.5v8zM29.5 4.2v7.6h4.2a3.8 3.8 0 0 0 0-7.6z"
      />
      <path d="M49.5 24V0h4.2L62.75 12 71.8 0H76v24h-4.5V7.7L62.75 19.3 54 7.7V24z" />
    </svg>
  )
}
