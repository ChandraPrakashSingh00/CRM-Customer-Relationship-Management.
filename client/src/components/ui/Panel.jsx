import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

// `link` holds { to, label } for the page that shows more.
function Panel({ title, icon: Icon, subtitle, link, action, className = '', children }) {
  return (
    <section className={`panel flex flex-col p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex gap-3">
          {Icon && <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand" />}
          <div>
            <h2 className="text-lg leading-7 font-semibold tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
        </div>
        {link && (
          <Link
            to={link.to}
            className="flex items-center gap-1.5 text-sm leading-7 font-medium whitespace-nowrap text-brand-ink hover:underline"
          >
            {link.label}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
        {action}
      </div>
      {children}
    </section>
  )
}

export default Panel
