import { Employee } from '../models/employee.js'
import { Lead } from '../models/lead.js'
import { getTeam } from '../services/team.js'

export async function listEmployees(req, res) {
  res.json(await getTeam())
}

export async function createEmployee(req, res) {
  const { name, email } = req.body ?? {}
  const employee = await Employee.create({ name, email })
  res.status(201).json(employee)
}

export async function deleteEmployee(req, res) {
  const leadCount = await Lead.countDocuments({ assignedTo: req.params.id })
  if (leadCount > 0) {
    return res.status(409).json({
      message: `Reassign this employee's leads (${leadCount}) before removing them.`,
    })
  }
  const employee = await Employee.findByIdAndDelete(req.params.id)
  if (!employee) return res.status(404).json({ message: 'Employee not found' })
  res.status(204).end()
}
