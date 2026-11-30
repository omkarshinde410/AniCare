import { describe, expect, it } from 'vitest'
import { analyzeAssistantMessage } from '../chatbot.js'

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
})
