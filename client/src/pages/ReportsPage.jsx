import { ChartColumn } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import ComparisonBars from '../components/charts/ComparisonBars.jsx'
import TrendChart from '../components/charts/TrendChart.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Field from '../components/ui/Field.jsx'
import Panel from '../components/ui/Panel.jsx'
import { useRequest } from '../hooks/useRequest.js'
import { api } from '../services/api.js'
import {
  dateFormat,
  dayFromToday,
  formatMonth,
  formatShortDay,
  formatShortRupees,
  numberFormat,
  percentFormat,
  rupeeFormat,
  toDayKey,
} from '../utils/format.js'

// The same colours as on the dashboard.
const ADDED = { label: 'Leads added', color: 'text-brand' }
const WON = { label: 'Customers won', color: 'text-status-converted' }
const LOST = { label: 'Leads lost', color: 'text-status-lost' }

function getPresets() {
  const now = new Date()
  const firstOfMonth = (offset) => toDayKey(new Date(now.getFullYear(), now.getMonth() + offset, 1))
  const today = dayFromToday()
  return [
    { label: 'This month', from: firstOfMonth(0), to: today },
    {
      label: 'Last month',
      from: firstOfMonth(-1),
      to: toDayKey(new Date(now.getFullYear(), now.getMonth(), 0)),
    },
    { label: 'Last 6 months', from: firstOfMonth(-5), to: today },
    { label: 'This year', from: `${now.getFullYear()}-01-01`, to: today },
  ]
}

function PeriodPicker({ from, to, presets, onChange }) {
  function handleSubmit(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    onChange({ from: values.get('from'), to: values.get('to') })
  }

  return (
    <div className="panel flex flex-wrap items-end justify-between gap-4 p-4">
      <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            aria-pressed={preset.from === from && preset.to === to}
            onClick={() => onChange(preset)}
            className="pill min-h-10"
          >
            {preset.label}
          </button>
        ))}
      </div>
      {/* The key puts new dates into the inputs after a preset was chosen. */}
      <form key={`${from} ${to}`} onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
        <Field label="From">
          <input name="from" type="date" required defaultValue={from} className="control" />
        </Field>
        <Field label="To">
          <input name="to" type="date" required defaultValue={to} className="control" />
        </Field>
        <button type="submit" className="btn btn-secondary">
          Show
        </button>
      </form>
    </div>
  )
}

function Figure({ label, value, note }) {
  return (
    <div className="panel p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd>
        <span className="block text-3xl font-semibold wrap-anywhere">{value}</span>
        <span className="text-sm text-muted">{note}</span>
      </dd>
    </div>
  )
}

function ResultPanel({ title, heading, rows }) {
  return (
    <Panel title={title}>
      <ComparisonBars
        heading={heading}
        noteHeading="Sales"
        series={[ADDED, WON]}
        rows={rows.map(({ name, added, won, value }, index) => ({
          // Two employees may share a name; the order only changes with the data.
          key: `${name} ${index}`,
          name,
          values: [added, won],
          note: rupeeFormat.format(value),
        }))}
        format={numberFormat.format}
      />
    </Panel>
  )
}

function LostPanel({ lost }) {
  const total = lost.reduce((sum, { count }) => sum + count, 0)
  return (
    <Panel title="Why leads were lost" className="@4xl:col-span-2">
      <ComparisonBars
        heading="Reason"
        noteHeading="Share"
        series={[LOST]}
        rows={lost.map(({ reason, count }) => ({
          key: String(reason),
          name: reason ?? 'No reason given',
          values: [count],
          note: percentFormat.format(count / total),
        }))}
        format={numberFormat.format}
      />
    </Panel>
  )
}

function Report({ report }) {
  const { totals, periods, unit, bySource, byEmployee, lost } = report

  if (totals.added + totals.won + lost.length === 0) {
    return (
      <div className="panel">
        <EmptyState icon={ChartColumn} title="Nothing in this period">
          No leads were added, converted or lost between these dates. Try a longer period.
        </EmptyState>
      </div>
    )
  }

  const points = periods.map(({ period }) => {
    if (unit === 'day') {
      const label = formatShortDay(period)
      return { key: period, label, axisLabel: label }
    }
    // Within a year, the month alone is clear.
    const axisLabel = formatMonth(period, { withYear: periods.length > 12 })
    return { key: period, label: formatMonth(period), axisLabel }
  })
  const valuesOf = (figure) => periods.map((entry) => entry[figure])

  return (
    <>
      <dl className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-4">
        <Figure
          label="Customers won"
          value={numberFormat.format(totals.won)}
          note="Converted in this period"
        />
        <Figure
          label="Sales"
          value={rupeeFormat.format(totals.value)}
          note="Deal value of those customers"
        />
        <Figure
          label="Leads added"
          value={numberFormat.format(totals.added)}
          note="New leads in this period"
        />
        <Figure
          label="Conversion rate"
          value={totals.added > 0 ? percentFormat.format(totals.addedConverted / totals.added) : '–'}
          note="Of the leads added, converted so far"
        />
      </dl>

      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
        <Panel title={`Leads added and customers won per ${unit}`}>
          <TrendChart
            title={`Leads added and customers won per ${unit}`}
            points={points}
            series={[
              { ...ADDED, values: valuesOf('added') },
              { ...WON, values: valuesOf('won') },
            ]}
            format={numberFormat.format}
            emptyText="No leads added or converted in this period"
          />
        </Panel>
        <Panel title={`Sales per ${unit}`}>
          <TrendChart
            kind="column"
            title={`Sales per ${unit}`}
            points={points}
            series={[{ label: 'won', color: 'text-success', values: valuesOf('value') }]}
            format={rupeeFormat.format}
            formatAxis={formatShortRupees}
            emptyText="No sales in this period. Change a lead with a deal value to Converted to see it here."
          />
        </Panel>
        {bySource.length > 0 && (
          <>
            <ResultPanel title="By source" heading="Source" rows={bySource} />
            <ResultPanel title="By employee" heading="Employee" rows={byEmployee} />
          </>
        )}
        {lost.length > 0 && <LostPanel lost={lost} />}
      </div>
    </>
  )
}

function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const presets = getPresets()
  const from = searchParams.get('from') ?? presets[2].from
  const to = searchParams.get('to') ?? presets[2].to

  const { data: report, error } = useRequest(
    api.getReport,
    new URLSearchParams({ from, to }).toString(),
  )
  const formatDay = (day) => dateFormat.format(new Date(`${day}T00:00`))

  return (
    <div className="space-y-4">
      <PageHeader
        title="Reports"
        subtitle={report && `${formatDay(report.from)} to ${formatDay(report.to)}`}
      />
      <PeriodPicker
        from={from}
        to={to}
        presets={presets}
        onChange={(period) => setSearchParams({ from: period.from, to: period.to })}
      />
      <ErrorMessage>{error}</ErrorMessage>
      {!report && !error && <p className="text-sm text-muted">Loading report…</p>}
      {report && !error && <Report report={report} />}
    </div>
  )
}

export default ReportsPage
