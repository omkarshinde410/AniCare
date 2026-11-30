import { afterEach, describe, expect, it, vi } from 'vitest'
import { analyzeAssistantMessage } from '../chatbot.js'
import { AssistantServiceError, getAssistantResponse } from '../assistantService.js'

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
            responseLanguage: 'en',
            animalType: 'dog',
            symptoms: ['fever', 'Unsupported symptom'],
            urgent: false,
          }),
        }],
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getAssistantResponse({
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

  it('falls back to Groq when Gemini authentication fails', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'invalid-gemini-key')
    vi.stubEnv('GROQ_API_KEY', 'test-groq-key')
    vi.stubEnv('GROQ_MODEL', 'openai/gpt-oss-20b')
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('', { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{
          message: {
            content: JSON.stringify({
              reply: 'I understood that your dog has a cough.',
              responseLanguage: 'en',
              animalType: 'Dog',
              symptoms: ['Coughing'],
              urgent: false,
            }),
          },
        }],
      }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getAssistantResponse({
      message: 'My dog is coughing',
      history: [],
      symptoms: [],
      language: 'en',
    })

    expect(result).toMatchObject({
      reply: 'I understood that your dog has a cough.',
      animalType: 'Dog',
      symptoms: ['Coughing'],
      needs: 'review',
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1]?.[0]).toBe('https://api.groq.com/openai/v1/chat/completions')
    const groqRequest = fetchMock.mock.calls[1]?.[1]
    expect(new Headers(groqRequest?.headers).get('authorization')).toBe('Bearer test-groq-key')
    expect(JSON.parse(groqRequest?.body as string)).toMatchObject({
      model: 'openai/gpt-oss-20b',
      response_format: { type: 'json_schema', json_schema: { strict: true } },
    })
  })

  it('uses Groq when no Gemini key is configured', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    vi.stubEnv('GROQ_API_KEY', 'test-groq-key')
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            reply: 'Which animal is coughing?',
            responseLanguage: 'en',
            animalType: '',
            symptoms: ['Coughing'],
            urgent: false,
          }),
        },
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getAssistantResponse({
      message: 'Something is coughing',
      history: [],
      symptoms: [],
      language: 'en',
    })

    expect(result).toMatchObject({ animalType: null, symptoms: ['Coughing'], needs: 'animal' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.groq.com/openai/v1/chat/completions')
  })

  it('uses the language detected in the user message for the assistant response', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key')
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      steps: [{
        type: 'model_output',
        content: [{
          type: 'text',
          text: JSON.stringify({
            reply: 'तुमच्या गायीला कोणती लक्षणे दिसत आहेत?',
            responseLanguage: 'mr',
            animalType: 'Cow',
            symptoms: [],
            urgent: false,
          }),
        }],
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await getAssistantResponse({
      message: 'माझी गाय आजारी आहे',
      history: [],
      symptoms: [],
      language: 'en',
    })

    expect(result).toMatchObject({
      reply: 'तुमच्या गायीला कोणती लक्षणे दिसत आहेत?',
      responseLanguage: 'mr',
      animalType: 'Cow',
      needs: 'symptoms',
    })
    expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string).system_instruction)
      .toContain('Detect the language of the latest user message')
  })

  it('explains that a deployed Groq fallback key is missing', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key')
    vi.stubEnv('GROQ_API_KEY', '')
    vi.stubEnv('GEMINI_MODEL', 'gemini-4-hydrogen')
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 503 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getAssistantResponse({
      message: 'My dog is coughing',
      history: [],
      symptoms: [],
      language: 'en',
    })).rejects.toMatchObject({
      statusCode: 503,
      message: expect.stringContaining('GROQ_API_KEY'),
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('reports when neither provider is configured instead of silently using local analysis', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    vi.stubEnv('GROQ_API_KEY', '')
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    await expect(getAssistantResponse({
      message: 'My dog is coughing',
      history: [],
      symptoms: [],
      language: 'en',
    })).rejects.toMatchObject<Partial<AssistantServiceError>>({ statusCode: 503 })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
