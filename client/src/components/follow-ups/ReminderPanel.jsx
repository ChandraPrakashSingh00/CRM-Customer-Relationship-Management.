import { Mail } from 'lucide-react'
import { useState } from 'react'
import { useRequest } from '../../hooks/useRequest.js'
import { api } from '../../services/api.js'
import ErrorMessage from '../ui/ErrorMessage.jsx'

const countEmails = (count) => `${count} ${count === 1 ? 'email' : 'emails'}`

function describeResult({ sent, failed }) {
  if (sent + failed === 0) return 'No employee has a follow-up due, so nothing was sent.'
  if (failed === 0) return `${countEmails(sent)} sent.`
  return `${countEmails(sent)} sent, ${failed} failed. The server window shows why.`
}

// Says whether the daily reminder emails are on, and sends them on request.
function ReminderPanel() {
  const { data: reminders } = useRequest(api.getReminders)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  async function handleSend() {
    if (!window.confirm('Email every employee their overdue and due follow-ups now?')) return
    setSending(true)
    setResult('')
    setError('')
    try {
      setResult(describeResult(await api.sendReminders()))
    } catch (requestError) {
      setError(requestError.detail)
    } finally {
      setSending(false)
    }
  }

  if (!reminders) return null

  return (
    <div className="space-y-2">
      <section className="panel flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 text-sm">
        <Mail aria-hidden="true" className="size-5 text-brand-ink" />
        <h2 className="font-semibold">Email reminders are {reminders.enabled ? 'on' : 'off'}</h2>
        <p role="status" className="text-muted">
          {result ||
            (reminders.enabled
              ? `Employees get their due follow-ups every day after ${reminders.time}.`
              : 'Add your mail settings to server/.env to turn them on.')}
        </p>
        {reminders.enabled && (
          <button
            type="button"
            disabled={sending}
            onClick={handleSend}
            className="btn btn-secondary ml-auto"
          >
            {sending ? 'Sending…' : 'Send now'}
          </button>
        )}
      </section>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  )
}

export default ReminderPanel
