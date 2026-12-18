function ErrorMessage({ children }) {
  if (!children) return null
  return (
    <p
      role="alert"
      className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
    >
      {children}
    </p>
  )
}

export default ErrorMessage
