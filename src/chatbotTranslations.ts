import type { Language } from './languageContext'

export const assistantCopy: Record<Language, {
  title: string
  animalHealth: string
  subtitle: string
  welcome: string
  placeholder: string
  send: string
  startVoice: string
  stopVoice: string
  readAloud: string
  reviewHeading: string
  age: string
  duration: string
  appetite: string
  temperature: string
  contextPrompt: string
  contextNote: string
  animal: string
  symptoms: string
  match: string
  matching: string
  askAnimal: string
  askSymptoms: string
  review: string
  urgent: string
  noMatches: string
  matches: string
  scoreNote: string
  disclaimer: string
  vetLink: string
  microphoneNote: string
  speechUnavailable: string
  microphoneDenied: string
  requestFailed: string
  animalRequired: string
  symptomRequired: string
  back: string
  startOver: string
  loading: string
  examples: string
  assistantMissing: string
}> = {
  en: {
    title: 'AniCare voice assistant',
    animalHealth: 'Animal health',
    subtitle: 'Describe your animal’s symptoms by voice or text. You can review and correct everything before matching.',
    welcome: 'Hello! Tell me which animal is unwell and what signs you have noticed. You can speak or type in English, Hindi, or Marathi.',
    placeholder: 'Describe the animal and symptoms…',
    send: 'Send',
    startVoice: 'Speak',
    stopVoice: 'Stop listening',
    readAloud: 'Read aloud',
    reviewHeading: 'Review what I understood',
    age: 'Animal age (optional)',
    duration: 'How long symptoms have been present (optional)',
    appetite: 'Appetite changes (optional)',
    temperature: 'Temperature, if known (optional)',
    contextPrompt: 'If known, add the animal’s age, symptom duration, appetite, or temperature. These details are for the veterinarian, not the dataset matcher.',
    contextNote: 'These extra details are shown for veterinary context only; the symptom matcher does not use them.',
    animal: 'Animal',
    symptoms: 'Recognized symptoms',
    match: 'Find closest dataset matches',
    matching: 'Checking matches…',
    askAnimal: 'Which animal are you concerned about? Name it and describe the signs you have noticed.',
    askSymptoms: 'Which symptoms have you noticed? You can choose them below if I did not recognize your wording.',
    review: 'I understood {animal} and {symptoms}. Please review or change these details before checking the reference data.',
    urgent: 'You mentioned a potentially urgent sign. Please contact a veterinarian promptly; do not wait for an app result.',
    noMatches: 'The reference dataset did not return a close match for these signs. I will not guess a disease.',
    matches: 'These are the closest reference-data matches, not a diagnosis.',
    scoreNote: 'Scores are relative to the matching records; they are not medical probabilities.',
    disclaimer: 'This experimental dataset match is not a diagnosis. I cannot recommend medicines, dosages, or treatment. Consult a qualified veterinarian, especially if symptoms are serious or worsening.',
    vetLink: 'Find a veterinarian',
    microphoneNote: 'Your message is sent to Google Gemini, or to Groq if Gemini is unavailable, to generate a reply. AniCare does not save chat or audio. Browser speech may also be processed by its provider. Review provider privacy terms; you can type instead.',
    speechUnavailable: 'Speech recognition is not available in this browser. You can still type your message.',
    microphoneDenied: 'Microphone access was not allowed. Check browser permissions or type your message.',
    requestFailed: 'I could not process that message. Please try again.',
    animalRequired: 'Choose an animal to continue.',
    symptomRequired: 'Choose at least one symptom to check matches.',
    back: 'Farmer home',
    startOver: 'Start a new check',
    loading: 'Loading the supported animal and symptom list…',
    examples: 'matching examples',
    assistantMissing: 'The assistant is not configured. Add GEMINI_API_KEY and/or GROQ_API_KEY to the server environment and restart AniCare.',
  },
  hi: {
    title: 'AniCare वॉइस सहायक',
    animalHealth: 'पशु स्वास्थ्य',
    subtitle: 'अपने पशु के लक्षण आवाज़ या लिखकर बताएं। मिलान से पहले आप सभी जानकारी जाँच और बदल सकते हैं।',
    welcome: 'नमस्ते! बताएं कि कौन-सा पशु बीमार है और आपने कौन-से लक्षण देखे हैं। आप हिंदी, मराठी या अंग्रेज़ी में बोल या लिख सकते हैं।',
    placeholder: 'पशु और लक्षणों का वर्णन करें…',
    send: 'भेजें',
    startVoice: 'बोलें',
    stopVoice: 'सुनना बंद करें',
    readAloud: 'जोर से सुनें',
    reviewHeading: 'समझी गई जानकारी जाँचें',
    age: 'पशु की उम्र (वैकल्पिक)',
    duration: 'लक्षण कब से हैं (वैकल्पिक)',
    appetite: 'भूख में बदलाव (वैकल्पिक)',
    temperature: 'तापमान, यदि पता हो (वैकल्पिक)',
    contextPrompt: 'यदि पता हो, तो पशु की उम्र, लक्षणों की अवधि, भूख या तापमान जोड़ें। यह जानकारी पशु चिकित्सक के लिए है, डेटासेट मिलान के लिए नहीं।',
    contextNote: 'यह अतिरिक्त जानकारी केवल पशु चिकित्सक के संदर्भ के लिए है; लक्षण मिलान इसका उपयोग नहीं करता।',
    animal: 'पशु',
    symptoms: 'पहचाने गए लक्षण',
    match: 'डेटासेट से मिलान देखें',
    matching: 'मिलान जाँचे जा रहे हैं…',
    askAnimal: 'आप किस पशु के बारे में बता रहे हैं? उसका नाम और दिखाई देने वाले लक्षण बताएं।',
    askSymptoms: 'आपने कौन-से लक्षण देखे हैं? यदि मैं आपके शब्द नहीं पहचान पाया, तो नीचे से चुनें।',
    review: 'मैंने {animal} और {symptoms} समझा है। संदर्भ डेटा देखने से पहले जानकारी जाँचें या बदलें।',
    urgent: 'आपने एक गंभीर लक्षण बताया है। ऐप के नतीजे की प्रतीक्षा न करें; जल्द पशु चिकित्सक से संपर्क करें।',
    noMatches: 'संदर्भ डेटासेट में इन लक्षणों का निकट मिलान नहीं मिला। मैं बीमारी का अनुमान नहीं लगाऊँगा।',
    matches: 'ये संदर्भ डेटा के निकटतम मिलान हैं, निदान नहीं।',
    scoreNote: 'स्कोर मिलते-जुलते रिकॉर्ड की तुलना है; यह बीमारी की संभावना नहीं है।',
    disclaimer: 'यह प्रायोगिक डेटासेट मिलान निदान नहीं है। मैं दवा, खुराक या उपचार की सलाह नहीं दे सकता। योग्य पशु चिकित्सक से सलाह लें, खासकर लक्षण गंभीर हों या बढ़ रहे हों।',
    vetLink: 'पशु चिकित्सक खोजें',
    microphoneNote: 'जवाब बनाने के लिए आपका संदेश Google Gemini या Gemini उपलब्ध न होने पर Groq को भेजा जाता है। AniCare चैट या ऑडियो सहेजता नहीं है। ब्राउज़र की वाणी सेवा भी आवाज़ संसाधित कर सकती है। सेवा की गोपनीयता शर्तें देखें; आप लिख भी सकते हैं।',
    speechUnavailable: 'इस ब्राउज़र में वाणी पहचान उपलब्ध नहीं है। आप संदेश लिख सकते हैं।',
    microphoneDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र अनुमति जाँचें या संदेश लिखें।',
    requestFailed: 'संदेश संसाधित नहीं हो सका। कृपया फिर से प्रयास करें।',
    animalRequired: 'जारी रखने के लिए पशु चुनें।',
    symptomRequired: 'मिलान देखने के लिए कम से कम एक लक्षण चुनें।',
    back: 'किसान होम',
    startOver: 'नई जाँच शुरू करें',
    loading: 'पशु और लक्षणों की सूची लोड हो रही है…',
    examples: 'मिलते-जुलते उदाहरण',
    assistantMissing: 'सहायक कॉन्फ़िगर नहीं है। सर्वर वातावरण में GEMINI_API_KEY और/या GROQ_API_KEY जोड़कर AniCare को फिर शुरू करें।',
  },
  mr: {
    title: 'AniCare व्हॉइस सहाय्यक',
    animalHealth: 'जनावरांचे आरोग्य',
    subtitle: 'तुमच्या जनावराची लक्षणे बोलून किंवा लिहून सांगा. जुळवणीपूर्वी तुम्ही माहिती तपासून बदलू शकता.',
    welcome: 'नमस्कार! कोणते जनावर आजारी आहे आणि कोणती लक्षणे दिसली ते सांगा. तुम्ही मराठी, हिंदी किंवा इंग्रजीत बोलू किंवा लिहू शकता.',
    placeholder: 'जनावर आणि लक्षणे सांगा…',
    send: 'पाठवा',
    startVoice: 'बोला',
    stopVoice: 'ऐकणे थांबवा',
    readAloud: 'मोठ्याने ऐका',
    reviewHeading: 'समजलेली माहिती तपासा',
    age: 'जनावराचे वय (ऐच्छिक)',
    duration: 'लक्षणे किती काळापासून आहेत (ऐच्छिक)',
    appetite: 'भुकेतील बदल (ऐच्छिक)',
    temperature: 'तापमान, माहिती असल्यास (ऐच्छिक)',
    contextPrompt: 'माहिती असल्यास जनावराचे वय, लक्षणांचा कालावधी, भूक किंवा तापमान जोडा. ही माहिती पशुवैद्यकांसाठी आहे, डेटासेट जुळवणीसाठी नाही.',
    contextNote: 'ही अतिरिक्त माहिती फक्त पशुवैद्यकीय संदर्भासाठी आहे; लक्षण जुळवणी ती वापरत नाही.',
    animal: 'जनावर',
    symptoms: 'ओळखलेली लक्षणे',
    match: 'डेटासेटमधील जुळवणी पहा',
    matching: 'जुळवणी तपासत आहे…',
    askAnimal: 'तुम्ही कोणत्या जनावराबद्दल सांगत आहात? त्याचे नाव आणि दिसणारी लक्षणे सांगा.',
    askSymptoms: 'तुम्हाला कोणती लक्षणे दिसली? तुमचे शब्द मला ओळखता आले नाहीत तर खालील यादीतून निवडा.',
    review: 'मला {animal} आणि {symptoms} समजले. संदर्भ माहिती तपासण्यापूर्वी तपशील तपासा किंवा बदला.',
    urgent: 'तुम्ही तातडीचे लक्षण सांगितले आहे. अॅपच्या निकालाची वाट पाहू नका; पशुवैद्यकाशी लवकर संपर्क करा.',
    noMatches: 'संदर्भ डेटासेटमध्ये या लक्षणांशी जवळचा जुळवणी परिणाम नाही. मी रोगाचा अंदाज लावणार नाही.',
    matches: 'हे संदर्भ डेटामधील जवळचे जुळवणी परिणाम आहेत; निदान नाही.',
    scoreNote: 'गुण हे जुळलेल्या नोंदींच्या तुलनेवर आधारित आहेत; ते आजाराची शक्यता नाहीत.',
    disclaimer: 'ही प्रायोगिक डेटासेट जुळवणी निदान नाही. मी औषध, मात्रा किंवा उपचार सुचवू शकत नाही. पात्र पशुवैद्यकांचा सल्ला घ्या, विशेषतः लक्षणे गंभीर किंवा वाढत असल्यास.',
    vetLink: 'पशुवैद्य शोधा',
    microphoneNote: 'उत्तर तयार करण्यासाठी तुमचा संदेश Google Gemini कडे किंवा Gemini उपलब्ध नसल्यास Groq कडे पाठवला जातो. AniCare चॅट किंवा ऑडिओ जतन करत नाही. ब्राउझरची वाणी सेवा देखील आवाज प्रक्रिया करू शकते. सेवा गोपनीयता अटी पहा; तुम्ही टाइप करू शकता.',
    speechUnavailable: 'या ब्राउझरमध्ये वाणी ओळख उपलब्ध नाही. तुम्ही संदेश टाइप करू शकता.',
    microphoneDenied: 'मायक्रोफोनची परवानगी मिळाली नाही. ब्राउझर परवानगी तपासा किंवा संदेश टाइप करा.',
    requestFailed: 'संदेश प्रक्रिया करता आला नाही. कृपया पुन्हा प्रयत्न करा.',
    animalRequired: 'पुढे जाण्यासाठी जनावर निवडा.',
    symptomRequired: 'जुळवणी पाहण्यासाठी किमान एक लक्षण निवडा.',
    back: 'शेतकरी मुख्यपृष्ठ',
    startOver: 'नवीन तपासणी सुरू करा',
    loading: 'जनावरांची आणि लक्षणांची यादी लोड होत आहे…',
    examples: 'जुळणारी उदाहरणे',
    assistantMissing: 'सहाय्यक कॉन्फिगर केलेला नाही. सर्व्हर वातावरणात GEMINI_API_KEY आणि/किंवा GROQ_API_KEY जोडा आणि AniCare पुन्हा सुरू करा.',
  },
}
