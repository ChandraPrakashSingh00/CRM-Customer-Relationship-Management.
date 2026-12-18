// Picks the employee a lead is assigned to. Extra props go to the <select>.
function EmployeeSelect({ employees, ...selectProps }) {
  return (
    <select {...selectProps}>
      <option value="">Unassigned</option>
      {employees.map((employee) => (
        <option key={employee._id} value={employee._id}>
          {employee.name}
        </option>
      ))}
    </select>
  )
}

export default EmployeeSelect
