import { Employee } from '../models/employee.js'
import { Lead } from '../models/lead.js'

// Every employee with the number of leads they hold and have converted.
export async function getTeam() {
  const [employees, groups] = await Promise.all([
    Employee.find().sort({ name: 1 }).lean(),
    Lead.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      {
        $group: {
          _id: '$assignedTo',
          leads: { $sum: 1 },
          converted: { $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] } },
        },
      },
    ]),
  ])
  const groupById = new Map(groups.map((group) => [String(group._id), group]))

  return employees.map(({ _id, name, email }) => {
    const { leads = 0, converted = 0 } = groupById.get(String(_id)) ?? {}
    return { _id, name, email, leads, converted }
  })
}
