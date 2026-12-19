import { Router } from 'express'
import { getFollowUpCount, listFollowUps } from '../controllers/follow-ups.js'

const router = Router()

router.get('/', listFollowUps)
router.get('/count', getFollowUpCount)

export default router
