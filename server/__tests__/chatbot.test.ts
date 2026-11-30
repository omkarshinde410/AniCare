import { afterEach, describe, expect, it, vi } from 'vitest'
import { analyzeAssistantMessage } from '../chatbot.js'
import { GeminiServiceError, getGeminiAssistantResponse } from '../geminiAssistant.js'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('voice assistant symptom recognition', () => {
  it('recognizes supported animals and symptom aliases', () => {
    expect(analyzeAssistantMessage('My dog is throwing up and has a fever')).toMatchObject({
      animalType: 'Dog',
      symptoms: expect.arrayContaining(['Vomiting', 'Fever']),
      needs: 'review',
    })
  })

  it('recognizes supported Hindi symptom and animal phrases', () => {
    expect(analyzeAssistantMessage('मेरी बकरी को जुलाब हैं')).toMatchObject({
      animalType: 'Goat',
      symptoms: ['Diarrhea'],
      needs: 'review',
    })
  })

  it('uses conversation slots and asks for the missing animal or symptoms', () => {
    expect(analyzeAssistantMessage('There is loose motion', 'Goat')).toMatchObject({
      animalType: 'Goat',
      symptoms: ['Diarrhea'],
      needs: 'review',
    })
    expect(analyzeAssistantMessage('It has had a fever for two days')).toMatchObject({
      animalType: null,
      symptoms: ['Fever'],
      needs: 'animal',
    })
  })

  it('does not add negated symptoms and flags breathing difficulty for escalation', () => {
    expect(analyzeAssistantMessage('My dog has a fever but no vomiting')).toMatchObject({
      symptoms: ['Fever'],
      urgent: false,
    })
    expect(analyzeAssistantMessage("My dog doesn't have vomiting")).toMatchObject({
      symptoms: [],
    })
    expect(analyzeAssistantMessage('My goat has difficulty breathing')).toMatchObject({
      urgent: true,
    })
  })

  it('keeps unsupported symptoms out of the structured symptom list', () => {
    expect(analyzeAssistantMessage('My dog has a purple tongue and is not eating')).toMatchObject({
      animalType: 'Dog',
      symptoms: ['Appetite Loss'],
      needs: 'review',
    })
  })

  it('uses stateless Gemini output and accepts only supported animal and symptom labels', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key')
    vi.stubEnv('GEMINI_MODEL', 'gemini-4-hydrogen')
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      steps: [{
        type: 'model_output',
        content: [{
          type: 'text',
          text: JSON.stringify({
            reply: 'I understood that your dog has a fever.',
            animalType: 'dog',
            symptoms: ['fever', 'Unsupported symptom'],
            urgent: false,
          }),
        }],
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getGeminiAssistantResponse({
      message: 'My dog has a fever',
      history: [],
      symptoms: [],
      language: 'en',
    })

    expect(result).toMatchObject({
      reply: 'I understood that your dog has a fever.',
      animalType: 'Dog',
      symptoms: ['Fever'],
      needs: 'review',
    })
    const [url, request] = fetchMock.mock.calls[0]!
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions')
    expect(request?.headers).toMatchObject({ 'x-goog-api-key': 'test-key' })
    expect(JSON.parse(request?.body as string)).toMatchObject({
      model: 'gemini-4-hydrogen',
      store: false,
      response_format: { mime_type: 'application/json' },
    })
  })

  it('reports a missing Gemini key instead of silently using local analysis', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    await expect(getGeminiAssistantResponse({
      message: 'My dog is coughing',
      history: [],
      symptoms: [],
      language: 'en',
    })).rejects.toMatchObject<Partial<GeminiServiceError>>({ statusCode: 503 })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
