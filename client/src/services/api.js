const UNREACHABLE = 'Could not reach the server. Check that it is running.'

export class ApiError extends Error {
  constructor(message, fields = {}) {
    super(message)
    this.name = 'ApiError'
    // Messages per form field, for showing next to the inputs
    this.fields = fields
    // The most specific message, for places without a form
    this.detail = Object.values(fields)[0] ?? message
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(UNREACHABLE)
  }

  if (response.status === 204) return null

  // Vite's proxy answers without JSON when the server is down.
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(data?.message ?? UNREACHABLE, data?.fields)
  }
  return data
}

export const api = {
  getDashboard: () => request('/dashboard'),

  getLeads: (query) => request(`/leads?${query}`),
  getBoard: (query) => request(`/leads/board?${query}`),
  exportLeads: (query) => request(`/leads/export?${query}`),
  checkImport: (rows) => request('/leads/import', { method: 'POST', body: { rows, dryRun: true } }),
  importLeads: (rows) => request('/leads/import', { method: 'POST', body: { rows } }),
  createLead: (lead) => request('/leads', { method: 'POST', body: lead }),
  updateLead: (id, changes) => request(`/leads/${id}`, { method: 'PATCH', body: changes }),
  deleteLead: (id) => request(`/leads/${id}`, { method: 'DELETE' }),

  getActivities: (leadId) => request(`/leads/${leadId}/activities`),
  addNote: (leadId, text) => request(`/leads/${leadId}/notes`, { method: 'POST', body: { text } }),

  getFollowUps: () => request('/follow-ups'),
  getDueCount: () => request('/follow-ups/count'),
  completeFollowUp: (leadId) => request(`/leads/${leadId}/follow-up-done`, { method: 'POST' }),

  getReminders: () => request('/reminders'),
  sendReminders: () => request('/reminders/send', { method: 'POST' }),

  getReport: (query) => request(`/reports?${query}`),

  getEmployees: () => request('/employees'),
  createEmployee: (employee) => request('/employees', { method: 'POST', body: employee }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
}
