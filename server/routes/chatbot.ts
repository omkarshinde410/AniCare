import { Router } from 'express'
import { z } from 'zod'
import { getAssistantResponse, AssistantServiceError } from '../assistantService.js'
import { getPredictionOptions } from '../diseasePrediction.js'
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('FARMER'))

router.get('/options', (_req, res) => {
  return res.json({
    ...getPredictionOptions(),
    assistantConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GROQ_API_KEY?.trim()),
  })
})

router.post('/message', async (req: AuthRequest, res) => {
  const parsed = z.object({
    message: z.string().trim().min(1).max(1200),
    history: z.array(z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().trim().min(1).max(1200),
    })).max(12).default([]),
    animalType: z.string().max(100).optional(),
    symptoms: z.array(z.string().min(1).max(100)).max(20).default([]),
    language: z.enum(['en', 'hi', 'mr']),
  }).safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({ message: 'Send a message and choose supported animal symptoms.' })
  }

  try {
    const response = await getAssistantResponse(parsed.data)
    return res.json(response)
  } catch (error) {
    if (error instanceof AssistantServiceError) {
      return res.status(error.statusCode).json({ message: error.message })
    }
    throw error
  }
})

export default router
