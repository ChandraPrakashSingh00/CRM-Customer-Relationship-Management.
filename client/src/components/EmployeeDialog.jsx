import { api } from '../api.js'
import Field from './Field.jsx'
import FormDialog from './FormDialog.jsx'

function EmployeeDialog({ onClose, onSaved }) {
  return (
    <FormDialog
      title="Add employee"
      submitLabel="Add employee"
      save={api.createEmployee}
      onSaved={onSaved}
      onClose={onClose}
    >
      {(errors) => (
        <>
          <Field label="Name" error={errors.name}>
            <input name="name" autoComplete="off" className="control" />
          </Field>
          <Field label="Email" error={errors.email}>
            <input name="email" type="email" autoComplete="off" className="control" />
          </Field>
        </>
      )}
    </FormDialog>
  )
}

export default EmployeeDialog
