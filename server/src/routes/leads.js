import { Router } from 'express'
import {
  addNote,
  completeFollowUp,
  createLead,
  deleteLead,
  exportLeads,
  getBoard,
  importLeads,
  listActivities,
  listLeads,
  updateLead,
} from '../controllers/leads.js'

const router = Router()

router.get('/', listLeads)
router.get('/board', getBoard)
router.get('/export', exportLeads)
router.post('/import', importLeads)
router.post('/', createLead)
router.patch('/:id', updateLead)
router.delete('/:id', deleteLead)
router.post('/:id/follow-up-done', completeFollowUp)
router.get('/:id/activities', listActivities)
router.post('/:id/notes', addNote)

export default router
