import { api } from '../../services/api.js'
import Field from '../ui/Field.jsx'
import FormDialog from '../ui/FormDialog.jsx'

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
