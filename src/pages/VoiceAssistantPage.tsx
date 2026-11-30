import { useEffect, useRef, useState, type FormEvent } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useLanguage, type Language } from '../languageContext'
import { assistantCopy } from '../chatbotTranslations'
import { translatePredictionText } from '../predictionTranslations'

type PredictionOptions = {
  animals: string[]
  symptoms: string[]
  assistantConfigured: boolean
}

type DiseaseMatch = {
  disease: string
  confidence: number
  matchingExamples: number
}

type AssistantAnalysis = {
  reply: string
  responseLanguage: Language
  animalType: string | null
  symptoms: string[]
  needs: 'animal' | 'symptoms' | 'review'
  urgent: boolean
}

type ChatMessage = {
  id: number
  role: 'assistant' | 'user'
  content: string
  matches?: DiseaseMatch[]
  context?: string[]
}

type SpeechResultLike = { 0?: { transcript: string } }
type SpeechEventLike = Event & { resultIndex: number; results: ArrayLike<SpeechResultLike> }
type SpeechErrorLike = Event & { error: string }
type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechEventLike) => void) | null
  onerror: ((event: SpeechErrorLike) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
  start: () => void
  stop: () => void
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

const languageCodes = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' } as const

export default function VoiceAssistantPage() {
  const { language } = useLanguage()
  const copy = assistantCopy[language]
  const [options, setOptions] = useState<PredictionOptions>({ animals: [], symptoms: [], assistantConfigured: false })
  const [animalType, setAnimalType] = useState('')
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [animalAge, setAnimalAge] = useState('')
  const [symptomDuration, setSymptomDuration] = useState('')
  const [appetite, setAppetite] = useState('')
  const [temperature, setTemperature] = useState('')
  const [analysis, setAnalysis] = useState<AssistantAnalysis | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, role: 'assistant', content: '' }])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [optionsLoadFailed, setOptionsLoadFailed] = useState(false)
  const [sending, setSending] = useState(false)
  const [matching, setMatching] = useState(false)
  const [listening, setListening] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const nextMessageId = useRef(1)
  const assistantLanguage: Language = analysis?.responseLanguage ?? language

  useEffect(() => {
    api.get<PredictionOptions>('/chatbot/options')
      .then(({ data }) => {
        setOptions(data)
        setOptionsLoadFailed(false)
      })
      .catch(() => {
        setOptionsLoadFailed(true)
        setError(copy.requestFailed)
      })
      .finally(() => setLoadingOptions(false))
  }, [copy.requestFailed])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  useEffect(() => () => {
    recognitionRef.current?.stop()
    window.speechSynthesis?.cancel()
  }, [])

  const translated = (value: string) => translatePredictionText(value, assistantLanguage) ?? value
  const spokenMessage = (message: ChatMessage) => {
    if (!message.matches) return message.content || copy.welcome
    const matchNames = message.matches.map((match) => `${translated(match.disease)} ${match.confidence} percent`).join('. ')
    return `${message.content} ${matchNames} ${assistantCopy[assistantLanguage].scoreNote} ${assistantCopy[assistantLanguage].disclaimer}`
  }

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setError(copy.speechUnavailable)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = languageCodes[assistantLanguage]
    utterance.voice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith(assistantLanguage)) ?? null
    window.speechSynthesis.speak(utterance)
  }

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop()
      return
    }

    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Recognition) {
      setError(copy.speechUnavailable)
      return
    }

    setError('')
    const recognition = new Recognition()
    recognition.lang = languageCodes[language]
    recognition.continuous = false
    recognition.interimResults = true
    recognition.onstart = () => setListening(true)
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ')
        .trim()
      setDraft(transcript)
    }
    recognition.onerror = (event) => {
      setListening(false)
      setError(event.error === 'not-allowed' ? copy.microphoneDenied : copy.speechUnavailable)
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setListening(false)
      setError(copy.speechUnavailable)
    }
  }

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const message = draft.trim()
    if (!message || sending || loadingOptions || !options.assistantConfigured) return

    setError('')
    setDraft('')
    setSending(true)
    setMessages((current) => [...current, { id: nextMessageId.current++, role: 'user', content: message }])

    try {
      const history = messages
        .filter((item) => item.id !== 0 && !item.matches)
        .slice(-12)
        .map(({ role, content }) => ({ role, content }))
      const response = await api.post<AssistantAnalysis>('/chatbot/message', {
        message,
        history,
        animalType,
        symptoms,
        language,
      })
      const result = response.data
      setAnimalType(result.animalType ?? '')
      setSymptoms(result.symptoms)
      setAnalysis(result)
      const reply = `${result.reply}${result.urgent ? ` ${assistantCopy[result.responseLanguage].urgent}` : ''}`
      setMessages((current) => [...current, { id: nextMessageId.current++, role: 'assistant', content: reply }])
    } catch (requestError: unknown) {
      setDraft(message)
      const errorMessage = axios.isAxiosError<{ message: string }>(requestError)
        ? requestError.response?.data?.message
        : undefined
      setError(errorMessage ?? copy.requestFailed)
    } finally {
      setSending(false)
    }
  }

  const toggleSymptom = (symptom: string) => {
    setSymptoms((current) => current.includes(symptom)
      ? current.filter((item) => item !== symptom)
      : [...current, symptom])
  }

  const startOver = () => {
    recognitionRef.current?.stop()
    window.speechSynthesis?.cancel()
    setAnimalType('')
    setSymptoms([])
    setAnimalAge('')
    setSymptomDuration('')
    setAppetite('')
    setTemperature('')
    setAnalysis(null)
    setMessages([{ id: 0, role: 'assistant', content: '' }])
    setDraft('')
    setError('')
    nextMessageId.current = 1
  }

  const findMatches = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!animalType || symptoms.length === 0 || matching) return

    setError('')
    setMatching(true)
    try {
      const response = await api.post<{ predictions: DiseaseMatch[] }>('/disease-predictions/predict', { animalType, symptoms })
      const context = [
        animalAge && `${assistantCopy[assistantLanguage].age}: ${animalAge}`,
        symptomDuration && `${assistantCopy[assistantLanguage].duration}: ${symptomDuration}`,
        appetite && `${assistantCopy[assistantLanguage].appetite}: ${appetite}`,
        temperature && `${assistantCopy[assistantLanguage].temperature}: ${temperature}`,
      ].filter((item): item is string => Boolean(item))
      setMessages((current) => [...current, {
        id: nextMessageId.current++,
        role: 'assistant',
        content: response.data.predictions.length ? assistantCopy[assistantLanguage].matches : assistantCopy[assistantLanguage].noMatches,
        matches: response.data.predictions,
        context,
      }])
    } catch (requestError: unknown) {
      const message = axios.isAxiosError<{ message: string }>(requestError)
        ? requestError.response?.data?.message
        : undefined
      setError(message ?? copy.requestFailed)
    } finally {
      setMatching(false)
    }
  }

  return (
    <main className="page shell voice-assistant-page">
      <header className="topbar">
        <div className="brand">AniCare</div>
        <Link to="/farmer">{copy.back}</Link>
      </header>

      <section className="voice-assistant-heading">
        <div>
          <span className="pill">{copy.animalHealth}</span>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <button className="button secondary" type="button" onClick={startOver}>{copy.startOver}</button>
      </section>

      <section className="voice-assistant-card card" aria-label={copy.title}>
        <div className="voice-chat-log" role="log" aria-live="polite" aria-relevant="additions text">
          {messages.map((message) => (
            <article className={`voice-chat-message ${message.role === 'user' ? 'is-user' : 'is-assistant'}`} key={message.id}>
              <p>{message.id === 0 ? copy.welcome : message.content}</p>
              {message.role === 'assistant' && (
                <button className="voice-read-button" type="button" onClick={() => speak(spokenMessage(message))}>
                  {copy.readAloud}
                </button>
              )}
              {message.matches && (
                <div className="voice-matches">
                  {message.matches.length > 0 && (
                    <>
                      <p className="muted">{assistantCopy[assistantLanguage].scoreNote}</p>
                      {message.matches.map((match) => (
                        <div className="voice-match-row" key={match.disease}>
                          <strong>{translated(match.disease)}</strong>
                          <span>{match.confidence}% · {match.matchingExamples} {assistantCopy[assistantLanguage].examples}</span>
                        </div>
                      ))}
                    </>
                  )}
                  <p className="voice-disclaimer">{assistantCopy[assistantLanguage].disclaimer}</p>
                  {message.context && message.context.length > 0 && (
                    <p className="voice-context-note">
                      {assistantCopy[assistantLanguage].contextNote} {message.context.join(' · ')}
                    </p>
                  )}
                  <Link className="button secondary" to="/farmer/doctors">{assistantCopy[assistantLanguage].vetLink}</Link>
                </div>
              )}
            </article>
          ))}
          {sending && <p className="voice-thinking" aria-live="polite">{copy.matching}</p>}
          {loadingOptions && <p className="voice-thinking" aria-live="polite">{copy.loading}</p>}
          <div ref={messagesEndRef} />
        </div>

        {analysis?.animalType && (
          <form className="voice-review-panel" onSubmit={findMatches}>
            <h2>{assistantCopy[assistantLanguage].reviewHeading}</h2>
            <label>
              {assistantCopy[assistantLanguage].animal}
              <select value={animalType} onChange={(event) => setAnimalType(event.target.value)} required>
                <option value="">{assistantCopy[assistantLanguage].animalRequired}</option>
                {options.animals.map((animal) => <option key={animal} value={animal}>{translated(animal)}</option>)}
              </select>
            </label>
            <p className="voice-context-prompt">{assistantCopy[assistantLanguage].contextPrompt}</p>
            <div className="voice-context-fields">
              <label>{assistantCopy[assistantLanguage].age}<input value={animalAge} onChange={(event) => setAnimalAge(event.target.value)} maxLength={40} /></label>
              <label>{assistantCopy[assistantLanguage].duration}<input value={symptomDuration} onChange={(event) => setSymptomDuration(event.target.value)} maxLength={80} /></label>
              <label>{assistantCopy[assistantLanguage].appetite}<input value={appetite} onChange={(event) => setAppetite(event.target.value)} maxLength={80} /></label>
              <label>{assistantCopy[assistantLanguage].temperature}<input value={temperature} onChange={(event) => setTemperature(event.target.value)} maxLength={40} /></label>
            </div>
            <fieldset>
              <legend>{assistantCopy[assistantLanguage].symptoms}</legend>
              <div className="voice-symptom-list">
                {options.symptoms.map((symptom) => (
                  <label className="symptom-option" key={symptom}>
                    <input
                      type="checkbox"
                      checked={symptoms.includes(symptom)}
                      onChange={() => toggleSymptom(symptom)}
                    />
                    <span>{translated(symptom)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="button primary" type="submit" disabled={matching || !animalType || symptoms.length === 0}>
              {matching ? assistantCopy[assistantLanguage].matching : assistantCopy[assistantLanguage].match}
            </button>
            {analysis.urgent && <p className="voice-urgent" role="alert">{assistantCopy[assistantLanguage].urgent}</p>}
          </form>
        )}

        {error && <p className="error voice-error" role="alert">{error}</p>}
        {!loadingOptions && !optionsLoadFailed && !options.assistantConfigured && (
          <p className="error voice-error" role="alert">{copy.assistantMissing}</p>
        )}
        {!loadingOptions && (
          <form className="voice-composer" onSubmit={sendMessage}>
            <label className="visually-hidden" htmlFor="voice-assistant-message">{copy.placeholder}</label>
            <textarea
              id="voice-assistant-message"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={copy.placeholder}
              rows={2}
              maxLength={1200}
            />
            <div className="voice-composer-actions">
              <button className="button secondary" type="button" onClick={toggleListening} disabled={sending}>
                {listening ? copy.stopVoice : copy.startVoice}
              </button>
              <button className="button primary" type="submit" disabled={sending || !draft.trim() || !options.assistantConfigured}>
                {copy.send}
              </button>
            </div>
          </form>
        )}
        <p className="voice-privacy-note">{copy.microphoneNote}</p>
      </section>
    </main>
  )
}
