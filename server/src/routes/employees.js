import { Router } from 'express'
import { createEmployee, deleteEmployee, listEmployees } from '../controllers/employees.js'

const router = Router()

router.get('/', listEmployees)
router.post('/', createEmployee)
router.delete('/:id', deleteEmployee)

export default router
