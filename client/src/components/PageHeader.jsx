import HeaderTools from './HeaderTools.jsx'

// Pages with their own search box leave out the one that searches all leads.
function PageHeader({ title, subtitle, action, showSearch = true }) {
  return (
    <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2">
      <h1 className="text-2xl font-bold tracking-tight after:mt-1 after:block after:h-1 after:w-8 after:rounded-full after:bg-brand-gradient @xl:text-3xl">
        {title}
      </h1>
      <HeaderTools showSearch={showSearch} />
      <p className="min-h-5 text-sm text-muted">{subtitle}</p>
      {action && <div className="justify-self-end">{action}</div>}
    </div>
  )
}

export default PageHeader
