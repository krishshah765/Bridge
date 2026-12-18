// All "AI" content in this prototype is scripted (Wizard-of-Oz). No language model is connected.

export const initialTank = [
  { id: 1, text: '¿A nombre de quién?', source: 'café session · today', kind: 'difficult' },
  { id: 2, text: 'Menú del día', source: 'Photo you chose · Calle Mayor', kind: 'photo' },
  { id: 3, text: 'ingresar dinero', source: 'bank preparation · Tue', kind: 'difficult' },
  { id: 4, text: 'Quisiera un café con leche', source: 'saved from Coach · Mon', kind: 'saved' },
  { id: 5, text: 'La cuenta, por favor', source: 'saved from Coach · Mon', kind: 'saved' },
  { id: 6, text: 'Para llevar', source: 'café session · Mon', kind: 'saved' },
  { id: 7, text: 'depositar vs ingresar', source: 'bank preparation · Tue', kind: 'difficult' },
  { id: 8, text: '¿Tiene cambio?', source: 'saved from Coach · Sun', kind: 'saved' },
  { id: 9, text: 'Sin azúcar', source: 'café session · Sun', kind: 'saved' },
].map((item, index) => ({ ...item, createdAt: Date.now() - index * 12 * 60 * 60 * 1000 }));

export const cafeScript = [
  { from: 'barista', es: 'Buenos días, ¿qué le pongo?', en: 'Good morning, what can I get you?', hint: 'Quisiera un café con leche, por favor.' },
  { from: 'you', es: 'Quisiera un café con leche, por favor.' },
  { from: 'barista', unexpected: true, es: 'Perfecto. ¿Y a nombre de quién lo apunto?', en: 'Perfect. And what name shall I put it under?', hint: 'Me llamo ____ / A nombre de ____' },
  { from: 'you', es: 'A nombre de Alex.' },
  { from: 'barista', es: 'Muy bien. Son 2,80 €.', en: 'Great. That is 2.80.', hint: '¿Puedo pagar con tarjeta?' },
];

// Keyword-matched answers for the Ask screen
export const knowledge = [
  { match: /coffee|café|cafe|milk|latte|tea/i, scenario: 'cafe', phrase: 'Quisiera un café con leche, por favor.', gloss: 'I would like a coffee with milk, please.', natural: 'Un café con leche, por favor.' },
  { match: /bank|account|deposit|money|card/i, scenario: 'bank', phrase: 'Quisiera abrir una cuenta, por favor.', gloss: 'I would like to open an account, please.', natural: '¿Puedo abrir una cuenta?' },
  { match: /direction|where|station|lost|find|toilet|bathroom/i, scenario: 'directions', phrase: '¿Dónde está la estación, por favor?', gloss: 'Where is the station, please?', natural: 'Perdone, ¿la estación?' },
  { match: /hello|\bhi\b|greet|good morning|how are you/i, scenario: 'coach', phrase: 'Buenos días, ¿qué tal?', gloss: 'Good morning, how are you?', natural: '¡Hola! ¿Qué tal?' },
  { match: /thank|thanks|please|sorry|excuse/i, scenario: 'coach', phrase: 'Muchas gracias, muy amable.', gloss: 'Thank you very much, that is kind.', natural: 'Gracias, ¡adiós!' },
];
export const redirectText = 'That’s outside what I can help with, but we could rehearse a real situation instead. Want to try one?';

export const situations = {
  Café: {
    say: [
      { es: 'Quisiera un café con leche.', en: 'I’d like a coffee with milk.' },
      { es: '¿Cuánto es?', en: 'How much is it?' },
      { es: '¿Puede repetir, más despacio?', en: 'Can you repeat that, more slowly?' },
    ],
    hear: [
      { es: '¿Para tomar aquí o para llevar?', en: 'Here or to go?' },
      { es: '¿A nombre de quién?', en: 'Under what name?' },
    ],
  },
  Bank: {
    say: [
      { es: 'Quisiera abrir una cuenta.', en: 'I’d like to open an account.' },
      { es: 'Quería ingresar dinero.', en: 'I wanted to deposit money.' },
      { es: '¿Qué documentos necesito?', en: 'What documents do I need?' },
    ],
    hear: [
      { es: '¿Tiene su pasaporte?', en: 'Do you have your passport?' },
      { es: 'Firme aquí, por favor.', en: 'Sign here, please.' },
    ],
  },
  Directions: {
    say: [
      { es: 'Perdone, ¿dónde está la estación?', en: 'Excuse me, where is the station?' },
      { es: '¿Está lejos?', en: 'Is it far?' },
      { es: 'No entiendo. ¿Puede escribirlo?', en: 'I don’t understand. Can you write it down?' },
    ],
    hear: [
      { es: 'Todo recto y a la derecha.', en: 'Straight on, then right.' },
      { es: 'Está a diez minutos andando.', en: 'It’s ten minutes on foot.' },
    ],
  },
};

export const practiceScenarios = {
  coach: {
    title: 'Spanish practice',
    opening: '¡Hola! ¿Qué quieres practicar?',
    vocabulary: [
      { term: 'por favor', meaning: 'Please; add it to make a request polite.' },
      { term: 'gracias', meaning: 'Thank you.' },
    ],
    checkpoint: {
      match: /por favor|gracias|quiero|quisiera/i,
      good: 'You tried a complete Spanish phrase.',
      improve: 'Try adding “por favor” to make your request sound polite.',
    },
    micReply: 'Quiero practicar español.',
    micReplies: [
      'Quiero practicar español.',
      '¿Cómo se dice “good morning” en español?',
      'Quiero aprender una frase nueva.',
      '¿Puedes hablar más despacio, por favor?',
    ],
    replies: [
      '¡Muy bien! ¿Puedes decirlo con una frase completa en español?',
      'Perfecto. ¿Dónde te gustaría usar esa frase?',
      '¡Buen trabajo! Sigamos practicando un poco más.',
    ],
  },
  bank: {
    title: 'Bank appointment',
    opening: 'Buenos días. ¿En qué puedo ayudarle?',
    vocabulary: [
      { term: 'cuenta', meaning: 'Account; “una cuenta” means “an account.”' },
      { term: 'ingresar', meaning: 'To deposit or put money into an account.' },
      { term: 'pasaporte', meaning: 'Passport.' },
      { term: 'por favor', meaning: 'Please; use it to make a request polite.' },
    ],
    checkpoint: {
      match: /por favor|quisiera|cuenta|pasaporte|ingresar/i,
      good: 'You used useful bank vocabulary and kept the conversation moving.',
      improve: 'Try a polite request with “quisiera” and “por favor.”',
    },
    micReply: 'Quisiera abrir una cuenta, por favor.',
    micReplies: [
      'Quisiera abrir una cuenta, por favor.',
      'Sí, aquí tiene mi pasaporte.',
      'La cuenta está a nombre de Alex.',
      'También quisiera ingresar dinero.',
      '¿Qué documentos necesito?',
    ],
    replies: [
      '¡Muy bien! También puedes decir “Quisiera abrir una cuenta.” ¿Tiene su pasaporte o identificación?',
      'Perfecto. ¿A nombre de quién abrimos la cuenta?',
      'Gracias. ¿También quiere ingresar dinero hoy?',
      '¡Buen trabajo! Has practicado abrir una cuenta, dar tu nombre y hablar de ingresar dinero.',
    ],
  },
  cafe: {
    title: 'Order at a café',
    opening: 'Buenos días, ¿qué le pongo?',
    vocabulary: [
      { term: 'quisiera', meaning: '“I would like”; a polite way to order.' },
      { term: 'con leche', meaning: 'With milk.' },
      { term: 'para llevar', meaning: 'To take away or to go.' },
      { term: 'la cuenta', meaning: 'The bill or check at a café.' },
      { term: 'por favor', meaning: 'Please; use it to make a request polite.' },
    ],
    checkpoint: {
      match: /quisiera|café|cafe|leche|por favor|llevar|tarjeta/i,
      good: 'You used a useful café phrase and made your order clear.',
      improve: 'Try ordering with “Quisiera…” and finish with “por favor.”',
    },
    micReply: 'Quisiera un café con leche, por favor.',
    micReplies: [
      'Quisiera un café con leche, por favor.',
      'Para llevar, por favor.',
      'A nombre de Alex.',
      '¿Puedo pagar con tarjeta?',
      'Y una botella de agua, por favor.',
      '¿Me trae la cuenta, por favor?',
    ],
    replies: [
      '¡Suena muy bien! ¿Para tomar aquí o para llevar?',
      'Perfecto. ¿A nombre de quién lo apunto?',
      'Muy bien. Son 2,80 €. ¿Pagará en efectivo o con tarjeta?',
      '¡Genial! Has pedido tu café, respondido preguntas y practicado dar tu nombre.',
    ],
  },
  directions: {
    title: 'Ask for directions',
    opening: 'Hola, ¿puedo ayudarte?',
    vocabulary: [
      { term: 'perdone', meaning: 'Excuse me; a polite way to get someone’s attention.' },
      { term: 'estación', meaning: 'Station.' },
      { term: 'todo recto', meaning: 'Straight ahead.' },
      { term: 'a la derecha', meaning: 'To the right.' },
      { term: 'andando', meaning: 'On foot or walking.' },
    ],
    checkpoint: {
      match: /perdone|dónde|donde|estación|esta|lejos|andando|derecha|izquierda/i,
      good: 'You asked for directions clearly and used helpful location words.',
      improve: 'Try starting with “Perdone” and asking “¿Dónde está…?”',
    },
    micReply: 'Perdone, ¿dónde está la estación?',
    micReplies: [
      'Perdone, ¿dónde está la estación?',
      '¿Está lejos de aquí?',
      '¿Puedo ir andando?',
      '¿Puede repetir más despacio, por favor?',
      'Muchas gracias por su ayuda.',
    ],
    replies: [
      'Claro. La estación está todo recto y luego a la derecha. ¿Quieres saber si está lejos?',
      'Está a unos diez minutos andando. Puedes confirmar: “¿Está lejos?”',
      '¡Muy bien! Ya sabes pedir indicaciones y confirmar el camino.',
      '¡Buen trabajo! Has practicado pedir y entender indicaciones.',
    ],
  },
};

export const situationOptions = [
  { id: 'bank', title: 'Banking', description: 'Appointments, accounts and money' },
  { id: 'restaurants', title: 'Restaurants and cafes', description: 'Ordering, questions and paying' },
  { id: 'university', title: 'University', description: 'Classes, lecturers and campus life' },
  { id: 'job', title: 'Job interviews', description: 'Introducing yourself and your experience' },
  { id: 'friends', title: 'Making friends', description: 'Starting and keeping a conversation going' },
  { id: 'healthcare', title: 'Healthcare', description: 'Explaining how you feel and asking for help' },
  { id: 'shopping', title: 'Shopping', description: 'Finding an item and asking about it' },
  { id: 'transport', title: 'Public transport', description: 'Tickets, stops and directions' },
];

function contextualScenario({ title, opening, vocabulary, micReply, replies, hint }) {
  return {
    title,
    opening,
    vocabulary,
    hint,
    checkpoint: {
      match: new RegExp(vocabulary.map(({ term }) => term).join('|'), 'i'),
      good: 'You used a useful phrase and kept the conversation moving.',
      improve: hint,
    },
    micReply,
    micReplies: [micReply],
    replies,
  };
}

const additionalScenarios = {
  university: contextualScenario({
    title: 'At university',
    opening: 'Hola. ¿Qué estudias en la universidad?',
    vocabulary: [
      { term: 'estudio', meaning: 'I study; use it to say what you are studying.' },
      { term: 'asignatura', meaning: 'A subject or course.' },
      { term: 'clase', meaning: 'A class or lesson.' },
    ],
    micReply: 'Estudio biología en la universidad.',
    replies: ['¡Qué interesante! ¿Cuál es tu asignatura favorita?', '¿Tienes clase hoy? Puedes contarme un poco más.'],
    hint: 'Start with what you study, then add a subject or class.',
  }),
  job: contextualScenario({
    title: 'Job interview',
    opening: 'Buenos días. ¿Puedes hablarme un poco de ti?',
    vocabulary: [
      { term: 'experiencia', meaning: 'Experience, especially work experience.' },
      { term: 'responsable', meaning: 'Responsible or reliable.' },
      { term: 'estudio', meaning: 'I study; useful when introducing your background.' },
    ],
    micReply: 'Estudio en la universidad y soy responsable.',
    replies: ['Gracias. ¿Qué experiencia tienes?', 'Muy bien. ¿Por qué te interesa este trabajo?'],
    hint: 'Mention your studies or one quality that would help in the role.',
  }),
  friends: contextualScenario({
    title: 'Making friends',
    opening: 'Hola, ¿eres nuevo en la universidad?',
    vocabulary: [
      { term: 'soy', meaning: 'I am; use it to introduce yourself.' },
      { term: 'estudiante', meaning: 'Student.' },
      { term: 'encanta', meaning: 'Love it; “me encanta” means “I love it.”' },
    ],
    micReply: 'Sí, soy estudiante internacional.',
    replies: ['¡Qué bien! ¿De dónde eres?', '¿Qué te gusta hacer en tu tiempo libre?'],
    hint: 'Share one small detail about yourself, then ask the other person a question.',
  }),
  healthcare: contextualScenario({
    title: 'At a health centre',
    opening: 'Buenos días. ¿Qué le pasa?',
    vocabulary: [
      { term: 'duele', meaning: 'It hurts; “me duele” means “it hurts me.”' },
      { term: 'desde', meaning: 'Since or for, when describing how long.' },
      { term: 'ayuda', meaning: 'Help.' },
    ],
    micReply: 'Me duele la cabeza desde ayer.',
    replies: ['Lo siento. ¿Desde cuándo se siente así?', 'Entiendo. ¿Necesita ayuda con algo más?'],
    hint: 'Name how you feel or where it hurts, then say when it started.',
  }),
  shopping: contextualScenario({
    title: 'Shopping',
    opening: 'Buenas tardes. ¿Puedo ayudarle?',
    vocabulary: [
      { term: 'busco', meaning: 'I am looking for.' },
      { term: 'talla', meaning: 'Size, especially clothing or shoes.' },
      { term: 'cuánto', meaning: 'How much; used to ask about a price.' },
    ],
    micReply: 'Busco una camisa, por favor.',
    replies: ['Claro. ¿Qué talla necesita?', 'Aquí tiene. ¿Quiere probársela?'],
    hint: 'Say what you are looking for, or ask about the size or price.',
  }),
  transport: contextualScenario({
    title: 'Using public transport',
    opening: 'Hola. ¿Adónde quiere ir?',
    vocabulary: [
      { term: 'billete', meaning: 'Ticket.' },
      { term: 'estación', meaning: 'Station.' },
      { term: 'sale', meaning: 'Leaves or departs.' },
    ],
    micReply: 'Quisiera un billete para el centro.',
    replies: ['Muy bien. ¿Sabe a qué hora sale el próximo autobús?', 'Puede bajar en la próxima estación.'],
    hint: 'Think of the destination or the ticket you need.',
  }),
};

export function scenarioForSituation(id) {
  if (id === 'bank') return practiceScenarios.bank;
  if (id === 'restaurants') return practiceScenarios.cafe;
  if (id === 'transport') return additionalScenarios.transport;
  if (id === 'university' || id === 'job' || id === 'friends' || id === 'healthcare' || id === 'shopping') {
    return additionalScenarios[id];
  }
  return practiceScenarios.coach;
}

export const exercises = [
  { title: 'Give your name', prompt: 'The barista asks “¿A nombre de quién?” Say your name.', hint: 'A nombre de ____', tankMatch: '¿A nombre de quién?' },
  { title: 'From your photo', prompt: 'Ask what the menú del día includes.', hint: '¿Qué incluye el menú del día?', photo: true, tankMatch: 'Menú del día' },
  { title: 'Ingresar vs depositar', prompt: 'Tell the bank you want to put money into your account.', hint: 'Quisiera ingresar dinero en mi cuenta.', tankMatch: 'ingresar dinero' },
];
