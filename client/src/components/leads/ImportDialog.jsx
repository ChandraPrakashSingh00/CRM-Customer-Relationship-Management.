import { Download } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../services/api.js'
import { countLeads, numberFormat } from '../../utils/format.js'
import { downloadTemplate, readLeads } from '../../utils/spreadsheet.js'
import Dialog from '../ui/Dialog.jsx'
import ErrorMessage from '../ui/ErrorMessage.jsx'

function SkippedRows({ skipped }) {
  return (
    <section>
      <h3 className="text-sm font-semibold">
        {numberFormat.format(skipped.length)} {skipped.length === 1 ? 'row' : 'rows'} will be
        skipped
      </h3>
      <div className="mt-2 max-h-56 overflow-y-auto rounded-md border border-line">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-page text-muted">
            <tr className="[&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
              <th scope="col">Row</th>
              <th scope="col">Name</th>
              <th scope="col">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {skipped.map(({ row, name, reason }) => (
              <tr key={row} className="align-top [&>td]:px-3 [&>td]:py-2">
                <td className="tabular-nums">{row}</td>
                <td className="wrap-anywhere">{name || '–'}</td>
                <td className="wrap-anywhere">{reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

// Reads a file, shows what would be added, and saves only after a second click.
function ImportDialog({ onClose, onImported }) {
  const [rows, setRows] = useState([])
  const [check, setCheck] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (problem) {
      setError(problem.message)
    } finally {
      setBusy(false)
    }
  }

  function handleFile(event) {
    const [file] = event.target.files
    setCheck(null)
    if (!file) return
    run(async () => {
      const leads = await readLeads(file)
      setCheck(await api.checkImport(leads))
      setRows(leads)
    })
  }

  const handleImport = () => run(async () => onImported(await api.importLeads(rows)))

  return (
    <Dialog title="Import leads from Excel" onClose={onClose}>
      <div className="mt-3 space-y-4">
        <p className="text-sm text-muted">
          Choose an .xlsx file with the columns Name, Phone and Email. You can also add Source,
          Status, Assigned to, Follow-up date and Deal value.
        </p>

        <input
          type="file"
          aria-label="Excel file"
          accept=".xlsx"
          disabled={busy}
          onChange={handleFile}
          className="block w-full rounded-md border border-dashed border-line p-3 text-sm file:mr-3 file:min-h-9 file:cursor-pointer file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:font-medium file:text-brand-ink"
        />
        <button
          type="button"
          onClick={() => run(downloadTemplate)}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-ink hover:underline"
        >
          <Download aria-hidden="true" className="size-4" />
          Download a template
        </button>

        <ErrorMessage>{error}</ErrorMessage>

        <p role="status" className="font-medium empty:hidden">
          {busy && 'Working…'}
          {!busy && check && `${countLeads(check.accepted)} ready to import`}
        </p>
        {check?.skipped.length > 0 && <SkippedRows skipped={check.skipped} />}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={(event) => event.currentTarget.closest('dialog').close()}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy || !check?.accepted}
            onClick={handleImport}
            className="btn btn-primary"
          >
            {check?.accepted > 0 ? `Import ${countLeads(check.accepted)}` : 'Import'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}

export default ImportDialog
