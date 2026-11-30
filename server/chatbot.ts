import { getPredictionOptions } from './diseasePrediction.js'

export type AssistantAnalysis = {
  animalType: string | null
  symptoms: string[]
  needs: 'animal' | 'symptoms' | 'review'
  urgent: boolean
}

const symptomAliases: Record<string, string[]> = {
  'Appetite Loss': ['loss of appetite', 'poor appetite', 'reduced appetite', 'not eating', 'stopped eating', 'भूख नहीं', 'भूख कम', 'खाना नहीं', 'भूक नाही', 'भूक कमी', 'खात नाही'],
  Diarrhea: ['loose motion', 'loose motions', 'loose stool', 'loose stools', 'दस्त', 'जुलाब'],
  Vomiting: ['vomit', 'throwing up', 'उल्टी', 'उलटी', 'वांती'],
  Lethargy: ['lethargic', 'very tired', 'सुस्ती', 'सुस्त', 'आळस'],
  Coughing: ['cough', 'खांसी', 'खोकला'],
  'Labored Breathing': ['difficulty breathing', 'trouble breathing', 'shortness of breath', 'fast breathing', 'rapid breathing', 'breathing fast', 'सांस लेने में कठिनाई', 'श्वास घेण्यास त्रास', 'धाप लागणे'],
  'Nasal Discharge': ['runny nose', 'नाक से पानी', 'नाक वाहणे'],
  'Eye Discharge': ['watery eyes', 'आँख से पानी', 'डोळ्यातून पाणी'],
  'Skin Lesions': ['skin sores', 'skin rash', 'त्वचा पर घाव', 'त्वचेवर जखम'],
  Lameness: ['limping', 'लंगड़ाना', 'लंगडणे'],
}

const animalAliases: Record<string, string[]> = {
  Cow: ['cattle', 'गाय'],
  Buffalo: ['भैंस', 'म्हैस'],
  Goat: ['बकरी', 'शेळी'],
  Sheep: ['भेड़', 'मेंढी'],
  Dog: ['कुत्ता', 'कुत्ते', 'कुत्रा'],
  Cat: ['बिल्ली', 'मांजर'],
  Chicken: ['मुर्गी', 'कोंबड़ी', 'कोंबडी'],
}

const urgentPhrases = [
  'difficulty breathing',
  'struggling to breathe',
  'severe bleeding',
  'heavy bleeding',
  'seizure',
  'unconscious',
  'collapsed',
  'गंभीर सांस की तकलीफ',
  'श्वास घेण्यास खूप त्रास',
]

function normalizeText(value: string): string {
  return value.toLocaleLowerCase().replace(/\bdoesn't\b/g, 'does not').replace(/[_-]+/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ')
}

function findPhrase(text: string, phrase: string): number {
  const normalizedPhrase = normalizeText(phrase)
  return ` ${text} `.indexOf(` ${normalizedPhrase} `)
}

function isNegated(text: string, phraseIndex: number): boolean {
  const beforePhrase = ` ${text} `.slice(0, phraseIndex)
  return /(?:^|\s)(?:no|not|without|never|does not(?: have)?|has no|नहीं|नही|नाही|नसल्याचे)\s*$/u.test(beforePhrase)
}

function hasPhrase(text: string, phrase: string): boolean {
  const phraseIndex = findPhrase(text, phrase)
  return phraseIndex >= 0 && !isNegated(text, phraseIndex)
}

export function analyzeAssistantMessage(
  message: string,
  knownAnimalType?: string,
  knownSymptoms: string[] = [],
): AssistantAnalysis {
  const options = getPredictionOptions()
  const normalizedMessage = normalizeText(message)
  const animalType = options.animals.find((animal) => {
    const aliases = animalAliases[animal] ?? []
    return hasPhrase(normalizedMessage, animal) || aliases.some((alias) => hasPhrase(normalizedMessage, alias))
  }) ?? options.animals.find((animal) => normalizeText(animal) === normalizeText(knownAnimalType ?? '')) ?? null

  const supportedSymptoms = new Map(options.symptoms.map((symptom) => [normalizeText(symptom), symptom]))
  const symptoms = new Set(knownSymptoms
    .map((symptom) => supportedSymptoms.get(normalizeText(symptom)))
    .filter((symptom): symptom is string => Boolean(symptom)))

  for (const symptom of options.symptoms) {
    const aliases = symptomAliases[symptom] ?? []
    if (hasPhrase(normalizedMessage, symptom) || aliases.some((alias) => hasPhrase(normalizedMessage, alias))) {
      symptoms.add(symptom)
    }
  }

  const urgent = urgentPhrases.some((phrase) => hasPhrase(normalizedMessage, phrase))
    || symptoms.has('Labored Breathing')

  return {
    animalType,
    symptoms: [...symptoms],
    needs: !animalType ? 'animal' : symptoms.size === 0 ? 'symptoms' : 'review',
    urgent,
  }
}
