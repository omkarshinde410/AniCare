import { Router } from 'express'
import { z } from 'zod'
import { analyzeAssistantMessage } from '../chatbot.js'
import { getPredictionOptions } from '../diseasePrediction.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('FARMER'))

router.get('/options', (_req, res) => {
  return res.json(getPredictionOptions())
})

router.post('/message', (req: AuthRequest, res) => {
  const parsed = z.object({
    message: z.string().trim().min(1).max(1200),
    animalType: z.string().optional(),
    symptoms: z.array(z.string().min(1)).max(20).default([]),
  }).safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({ message: 'Send a message and choose supported animal symptoms.' })
  }

  return res.json(analyzeAssistantMessage(parsed.data.message, parsed.data.animalType, parsed.data.symptoms))
})

export default router
