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
];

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

export const exercises = [
  { title: 'Give your name', prompt: 'The barista asks “¿A nombre de quién?” Say your name.', hint: 'A nombre de ____', tankMatch: '¿A nombre de quién?' },
  { title: 'From your photo', prompt: 'Ask what the menú del día includes.', hint: '¿Qué incluye el menú del día?', photo: true, tankMatch: 'Menú del día' },
  { title: 'Ingresar vs depositar', prompt: 'Tell the bank you want to put money into your account.', hint: 'Quisiera ingresar dinero en mi cuenta.', tankMatch: 'ingresar dinero' },
];
