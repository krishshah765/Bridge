import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { colors, fonts } from '../theme';
import { Bubble, BubbleText, Btn, Card, Icon, InputBar, Row, Txt } from './ui';
import { useTank } from '../store';
import { speak } from '../speech';

function getContextualExplanation(coachText, scenario, question = '') {
  const questions = coachText.match(/¿[^?]+\?/g) || [];
  const prompt = questions[questions.length - 1] || coachText;
  const normalizedPrompt = prompt.toLowerCase();
  let translation = 'This reply responds to what you said and invites you to continue the conversation.';

  if (normalizedPrompt.includes('para tomar aquí') || normalizedPrompt.includes('para llevar')) {
    translation = 'They are asking whether you want your order here or to take it away.';
  } else if (normalizedPrompt.includes('a nombre de quién')) {
    translation = 'They are asking what name to put the order or account under.';
  } else if (normalizedPrompt.includes('efectivo') || normalizedPrompt.includes('tarjeta')) {
    translation = 'They are asking whether you will pay in cash or by card.';
  } else if (normalizedPrompt.includes('qué le pongo')) {
    translation = 'They are asking what you would like to order.';
  } else if (normalizedPrompt.includes('tiene su pasaporte')) {
    translation = 'They are asking whether you have your passport or identification.';
  } else if (normalizedPrompt.includes('qué estudias')) {
    translation = 'They are asking what you study at university.';
  } else if (normalizedPrompt.includes('qué le pasa')) {
    translation = 'They are asking what is wrong or how you are feeling.';
  } else if (normalizedPrompt.includes('puedo ayudarle')) {
    translation = 'They are asking whether you need help finding something.';
  } else if (normalizedPrompt.includes('adónde quiere ir')) {
    translation = 'They are asking where you would like to go.';
  }

  const words = (scenario.vocabulary || []).filter(({ term }) => normalizedPrompt.includes(term.toLowerCase()));
  const context = question
    ? `For ${scenario.title.toLowerCase()}, this helps you understand the latest Coach reply and decide what to say next.`
    : `In ${scenario.title.toLowerCase()}, this question helps the other person continue with the next part of the conversation.`;
  return { prompt, translation, context, words, question };
}

export default function PracticeChat({ scenario, initialPrompt, startWithMic = false, getReply }) {
  const { addItem, contributions } = useTank();
  const firstCoachText = initialPrompt?.reply || scenario.opening;
  const [messages, setMessages] = useState(() => [
    ...(initialPrompt ? [{ id: 0, from: 'user', text: initialPrompt.text }] : []),
    { id: initialPrompt ? 1 : 0, from: 'coach', text: firstCoachText },
  ]);
  const [turn, setTurn] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedVocabulary, setSelectedVocabulary] = useState(null);
  const [savedFeedbackIds, setSavedFeedbackIds] = useState(() => new Set());
  const [recovery, setRecovery] = useState(null);
  const [helpMode, setHelpMode] = useState(false);
  const [pendingSave, setPendingSave] = useState(null);
  const [saveNote, setSaveNote] = useState('');
  const scroll = useRef(null);
  const nextId = useRef(initialPrompt ? 2 : 1);
  const learnerInputs = useRef([]);
  const lastCoachPrompt = useRef(firstCoachText);
  const coachTimer = useRef(null);
  const micTimer = useRef(null);
  const activeCoach = useRef(null);
  const onMicRef = useRef(null);

  const openSave = (text, kind, feedbackId = null) => {
    setPendingSave({ text, kind, feedbackId });
    setSaveNote('');
  };

  const confirmSave = () => {
    if (!pendingSave) return;
    const saved = addItem(pendingSave.text, `${scenario.title} · practice`, pendingSave.kind, saveNote);
    if (!saved) {
      const permitted = pendingSave.kind === 'difficult' ? contributions.difficulties : contributions.expressions;
      Alert.alert(permitted ? 'Already in your Tank' : 'Saving is turned off', permitted ? 'This expression is already saved.' : 'Turn on this contribution type in Privacy and data to save it.');
      return;
    }
    if (pendingSave.feedbackId) setSavedFeedbackIds((current) => new Set(current).add(pendingSave.feedbackId));
    setPendingSave(null);
    setSaveNote('');
  };

  const saveFeedback = (message) => {
    const text = `${scenario.title}: ${message.good} Try next: ${message.improve}`;
    openSave(text, 'saved', message.id);
  };

  const finishCoachSpeech = useCallback(() => {
    if (coachTimer.current) clearInterval(coachTimer.current);
    coachTimer.current = null;
    if (activeCoach.current) {
      const { id, text } = activeCoach.current;
      setMessages((current) => current.map((message) => (
        message.id === id ? { ...message, text, speaking: false } : message
      )));
      activeCoach.current = null;
    }
  }, []);

  const speakCoachText = useCallback((id, text) => {
    finishCoachSpeech();
    activeCoach.current = { id, text };
    const words = text.split(/\s+/);
    let visibleWords = 0;
    coachTimer.current = setInterval(() => {
      visibleWords += 1;
      const complete = visibleWords >= words.length;
      setMessages((current) => current.map((message) => (
        message.id === id
          ? { ...message, text: words.slice(0, visibleWords).join(' '), speaking: !complete }
          : message
      )));
      if (complete) {
        clearInterval(coachTimer.current);
        coachTimer.current = null;
        activeCoach.current = null;
      }
    }, 100);
  }, [finishCoachSpeech]);

  const repeatSlowly = () => {
    const text = [...messages].reverse().find((message) => message.from === 'coach' && message.text)?.text || lastCoachPrompt.current;
    setRecovery({ type: 'repeat', text });
    speak(text, 0.6);
  };

  const explainMeaning = () => {
    setRecovery({ type: 'meaning', ...getContextualExplanation(lastCoachPrompt.current, scenario) });
  };

  const giveHint = () => {
    const text = scenario.hint || scenario.checkpoint?.improve || 'Start with one useful word from the conversation, then add a short detail.';
    setRecovery({ type: 'hint', text });
  };

  const askInEnglish = (question) => {
    const text = question.trim();
    if (!text) return;
    const coachText = lastCoachPrompt.current;
    const explanation = getContextualExplanation(coachText, scenario, text);
    setMessages((current) => [
      ...current,
      { id: nextId.current++, from: 'user', text },
      { id: nextId.current++, from: 'clarification', ...explanation },
    ]);
    setHelpMode(false);
    setRecovery(null);
  };

  const send = useCallback((text, spoken = false) => {
    const message = text.trim();
    if (!message) return;
    finishCoachSpeech();
    if (micTimer.current) clearInterval(micTimer.current);
    micTimer.current = null;
    setListening(false);
    setTranscript('');
    setRecovery(null);
    setHelpMode(false);

    const userId = nextId.current++;
    const asksForCafeClarification = scenario.title === 'Order at a café'
      && /\b(?:what|where|when|who|why|how|can|could|would|do|does|did|is|are|mean|understand|repeat)\b/i.test(message);
    if (asksForCafeClarification) {
      const clarification = getContextualExplanation(lastCoachPrompt.current, scenario, message);
      const clarificationId = nextId.current++;
      setMessages((current) => [
        ...current,
        { id: userId, from: 'user', text: message },
        { id: clarificationId, from: 'clarification', ...clarification },
      ]);
      return;
    }

    const coachId = nextId.current++;
    const coachText = getReply
      ? getReply(message, turn)
      : scenario.replies[turn] || '¡Muy bien! ¿Qué más dirías en esta situación?';
    lastCoachPrompt.current = coachText;
    learnerInputs.current = [...learnerInputs.current, message];
    const nextTurn = turn + 1;
    const checkpoint = scenario.checkpoint && nextTurn % 2 === 0
      ? {
        id: nextId.current++,
        from: 'feedback',
        good: scenario.checkpoint.match.test(learnerInputs.current.slice(-2).join(' ')) ? scenario.checkpoint.good : 'You stuck with the conversation and gave it a try.',
        improve: scenario.checkpoint.improve,
      }
      : null;
    setMessages((current) => [
      ...current,
      { id: userId, from: 'user', text: message },
      spoken
        ? { id: coachId, from: 'coach', text: '', speaking: true }
        : { id: coachId, from: 'coach', text: coachText },
      ...(checkpoint ? [checkpoint] : []),
    ]);
    setTurn(nextTurn);
    if (spoken) speakCoachText(coachId, coachText);
  }, [finishCoachSpeech, getReply, scenario, speakCoachText, turn]);

  const renderCoachText = (messageId, text) => {
    const vocabulary = scenario.vocabulary || [];
    if (!text || vocabulary.length === 0) return text;
    const terms = [...vocabulary].sort((a, b) => b.term.length - a.term.length);
    const pattern = new RegExp(terms.map(({ term }) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
    const chunks = [];
    let cursor = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > cursor) chunks.push({ text: text.slice(cursor, match.index) });
      const vocabularyItem = terms.find((item) => item.term.toLowerCase() === match[0].toLowerCase());
      chunks.push({ text: match[0], vocabularyItem });
      cursor = match.index + match[0].length;
    }
    if (cursor < text.length) chunks.push({ text: text.slice(cursor) });
    return chunks.map((chunk, index) => chunk.vocabularyItem ? (
      <Text
        key={`${chunk.text}-${index}`}
        onPress={() => setSelectedVocabulary({ messageId, ...chunk.vocabularyItem })}
        accessibilityRole="button"
        accessibilityLabel={`Learn ${chunk.text}`}
        style={{ color: colors.primary, textDecorationLine: 'underline', textDecorationStyle: 'dotted', fontWeight: '700' }}
      >
        {chunk.text}
      </Text>
    ) : <Text key={`text-${index}`}>{chunk.text}</Text>);
  };

  const onMic = useCallback(() => {
    if (listening) return;
    finishCoachSpeech();
    setListening(true);
    setTranscript('');
    const micReplies = scenario.micReplies || [scenario.micReply];
    const spokenReply = micReplies[turn % micReplies.length];
    const words = spokenReply.split(/\s+/);
    let visibleWords = 0;
    micTimer.current = setInterval(() => {
      visibleWords += 1;
      setTranscript(words.slice(0, visibleWords).join(' '));
      if (visibleWords >= words.length) {
        clearInterval(micTimer.current);
        micTimer.current = null;
        setListening(false);
        setTranscript('');
        send(spokenReply, true);
      }
    }, 180);
  }, [finishCoachSpeech, listening, scenario, send, turn]);

  useEffect(() => () => {
    if (coachTimer.current) clearInterval(coachTimer.current);
    if (micTimer.current) clearInterval(micTimer.current);
  }, []);

  useEffect(() => {
    onMicRef.current = onMic;
  }, [onMic]);

  useEffect(() => {
    if (startWithMic) onMicRef.current?.();
  }, [startWithMic]);

  useEffect(() => {
    const timeout = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
    return () => {
      clearTimeout(timeout);
    };
  }, [messages, selectedVocabulary, transcript]);

  return (
    <>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((message) => (
          message.from === 'clarification' ? (
            <Card key={message.id} style={{ gap: 6, backgroundColor: colors.amberTint, borderColor: '#EBCF8F' }}>
              <Txt v="label" style={{ color: colors.amberDeep }}>Quick clarification</Txt>
              {message.question ? <Txt v="bodyB">You asked: {message.question}</Txt> : null}
              <Txt v="label" style={{ color: colors.amberDeep }}>English meaning</Txt>
              <Txt v="body">{message.translation}</Txt>
              <Txt v="small">{message.prompt}</Txt>
              <Txt v="body">{message.context}</Txt>
              {message.words?.length ? (
                <View style={{ gap: 3 }}>
                  <Txt v="bodyB">Key words</Txt>
                  {message.words.map((word) => <Txt key={word.term} v="small">{word.term}: {word.meaning}</Txt>)}
                </View>
              ) : null}
              {message.question ? (
                <Pressable onPress={() => { setHelpMode(false); setRecovery(null); }} accessibilityRole="button" accessibilityLabel="Return to the Spanish conversation" style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                  <Txt v="bodyB" style={{ color: colors.primary }}>Back to the conversation</Txt>
                </Pressable>
              ) : null}
            </Card>
          ) : message.from === 'feedback' ? (
            <Card key={message.id} style={{ gap: 8, backgroundColor: colors.tint, borderColor: colors.tint }}>
              <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Txt v="label" style={{ color: colors.primary }}>Quick check-in</Txt>
                <Pressable
                  onPress={() => saveFeedback(message)}
                  disabled={savedFeedbackIds.has(message.id)}
                  accessibilityRole="button"
                  accessibilityLabel={savedFeedbackIds.has(message.id) ? 'Saved to Insight Tank' : 'Save practice insight to Insight Tank'}
                  style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', opacity: savedFeedbackIds.has(message.id) ? 0.65 : 1 }}
                >
                  <Icon name="tank" size={20} color={colors.amberDeep} />
                </Pressable>
              </Row>
              <View style={{ gap: 3 }}>
                <Txt v="bodyB">What’s going well</Txt>
                <Txt v="body">{message.good}</Txt>
              </View>
              <View style={{ gap: 3 }}>
                <Txt v="bodyB">Try next</Txt>
                <Txt v="body">{message.improve}</Txt>
              </View>
            </Card>
          ) : (
            <View key={message.id} style={{ gap: 4 }}>
              <Bubble from={message.from === 'user' ? 'user' : 'coach'}>
                {message.from === 'coach' && message.speaking ? (
                  <Row style={{ alignItems: 'flex-start', gap: 6 }}>
                    <Icon name="mic" size={16} color={colors.primary} />
                    <BubbleText>{renderCoachText(message.id, message.text) || '…'}</BubbleText>
                  </Row>
                ) : (
                  <BubbleText from={message.from === 'user' ? 'user' : undefined}>
                    {message.from === 'coach' ? renderCoachText(message.id, message.text) : message.text}
                  </BubbleText>
                )}
              </Bubble>
              {selectedVocabulary?.messageId === message.id ? (
                <Card style={{ maxWidth: '86%', gap: 4, borderColor: colors.primary }}>
                  <Row style={{ justifyContent: 'space-between', gap: 12 }}>
                    <Txt v="phraseSm" style={{ flex: 1, color: colors.primary }}>{selectedVocabulary.term}</Txt>
                    <Pressable onPress={() => setSelectedVocabulary(null)} accessibilityRole="button" accessibilityLabel="Close word meaning">
                      <Icon name="x" size={18} color={colors.muted} />
                    </Pressable>
                  </Row>
                  <Txt v="body">{selectedVocabulary.meaning}</Txt>
                </Card>
              ) : null}
              {message.from === 'coach' && message.text ? (
                <Row style={{ gap: 6, flexWrap: 'wrap' }}>
                  <SaveAction label="Save expression" icon="save" onPress={() => openSave(message.text, 'saved')} />
                  <SaveAction label="Mark difficult" icon="flag" onPress={() => openSave(message.text, 'difficult')} />
                </Row>
              ) : null}
            </View>
          )
        ))}
        {listening && transcript ? (
          <Bubble from="user">
            <Row style={{ alignItems: 'flex-start', gap: 6 }}>
              <Icon name="mic" size={16} color="#fff" />
              <BubbleText from="user">{transcript}</BubbleText>
            </Row>
          </Bubble>
        ) : null}
      </ScrollView>
      {recovery ? (
        <Card style={{ marginBottom: 8, gap: 5, backgroundColor: recovery.type === 'hint' ? colors.amberTint : colors.tint, borderColor: recovery.type === 'hint' ? '#EBCF8F' : colors.tint }}>
          <Row style={{ gap: 7 }}>
            <Icon name={recovery.type === 'repeat' ? 'slow' : recovery.type === 'hint' ? 'bulb' : 'q'} size={17} color={recovery.type === 'hint' ? colors.amberDeep : colors.primary} />
            <Txt v="bodyB">{recovery.type === 'repeat' ? 'Repeating slowly · text shown below' : recovery.type === 'hint' ? 'A hint to help you continue' : 'Meaning and context'}</Txt>
          </Row>
          <Txt v="body">{recovery.type === 'repeat' ? recovery.text : recovery.type === 'hint' ? recovery.text : recovery.translation}</Txt>
          {recovery.type === 'meaning' ? <Txt v="small">{recovery.context}</Txt> : null}
          {recovery.type === 'meaning' && recovery.words.length ? recovery.words.map((word) => <Txt key={word.term} v="small">{word.term}: {word.meaning}</Txt>) : null}
        </Card>
      ) : null}
      <View style={{ gap: 5, paddingTop: 2 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <RecoveryAction icon="slow" label="Repeat slowly" onPress={repeatSlowly} />
          <RecoveryAction icon="q" label="Explain meaning" onPress={explainMeaning} />
          <RecoveryAction icon="bulb" label="Give me a hint" onPress={giveHint} />
        </View>
        <Pressable
          onPress={() => setHelpMode((current) => !current)}
          accessibilityRole="button"
          accessibilityLabel={helpMode ? 'Return to Spanish reply input' : 'Ask a question in English'}
          style={{ minHeight: 42, justifyContent: 'center', alignItems: 'center' }}
        >
          <Txt v="bodyB" style={{ color: colors.primary }}>{helpMode ? 'Back to Spanish reply' : 'Ask in English'}</Txt>
        </Pressable>
      </View>
      <InputBar
        onSubmit={helpMode ? askInEnglish : send}
        onMic={onMic}
        listening={listening}
        showMic={!helpMode}
        placeholder={helpMode ? 'Ask about the last Coach reply…' : 'Type or speak your reply…'}
        accessibilityLabel={helpMode ? 'Ask a question in English' : 'Your Spanish reply'}
      />

      <Modal visible={Boolean(pendingSave)} transparent animationType="slide" onRequestClose={() => setPendingSave(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 }}>
            <Row style={{ justifyContent: 'space-between', gap: 8 }}>
              <Txt v="h2" style={{ flex: 1 }}>{pendingSave?.kind === 'difficult' ? 'Mark this difficult' : 'Save expression'}</Txt>
              <Pressable onPress={() => setPendingSave(null)} accessibilityRole="button" accessibilityLabel="Close save form" style={{ minWidth: 48, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
                <Txt v="bodyB" style={{ color: colors.primary }}>Close</Txt>
              </Pressable>
            </Row>
            <Card style={{ gap: 5 }}>
              <Txt v="label">This will be saved to your Insight Tank</Txt>
              <Txt v="bodyB">{pendingSave?.text}</Txt>
            </Card>
            <TextInput
              value={saveNote}
              onChangeText={setSaveNote}
              placeholder="Optional note"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Optional note for this saved item"
              style={{ minHeight: 48, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, fontFamily: fonts.medium, fontSize: 15, color: colors.text }}
            />
            {pendingSave && !(pendingSave.kind === 'difficult' ? contributions.difficulties : contributions.expressions) ? (
              <Txt v="small">This contribution type is turned off in Privacy and data.</Txt>
            ) : null}
            <Btn label="Save to Insight Tank" full onPress={confirmSave} />
          </View>
        </View>
      </Modal>
    </>
  );
}

function RecoveryAction({ icon, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ flex: 1, minHeight: 48, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, paddingHorizontal: 4, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
    >
      <Icon name={icon} size={16} color={colors.primary} />
      <Text style={{ flexShrink: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 11, color: colors.primary }}>{label}</Text>
    </Pressable>
  );
}

function SaveAction({ label, icon, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8 }}>
      <Icon name={icon} size={15} color={colors.primary} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.primary }}>{label}</Text>
    </Pressable>
  );
}
