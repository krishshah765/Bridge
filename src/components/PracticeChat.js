import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { colors } from '../theme';
import { Bubble, BubbleText, Card, Icon, InputBar, Row, Txt } from './ui';
import { useTank } from '../store';

function getCafeClarification(coachText) {
  const questions = coachText.match(/¿[^?]+\?/g) || [];
  const prompt = questions[questions.length - 1] || coachText;
  const normalizedPrompt = prompt.toLowerCase();
  let meaning = 'The coach is asking you to respond in Spanish.';

  if (normalizedPrompt.includes('para tomar aquí') || normalizedPrompt.includes('para llevar')) {
    meaning = 'They’re asking whether you want to have your order here or take it to go.';
  } else if (normalizedPrompt.includes('a nombre de quién')) {
    meaning = 'They’re asking what name to put the order under.';
  } else if (normalizedPrompt.includes('efectivo') || normalizedPrompt.includes('tarjeta')) {
    meaning = 'They’re asking whether you’ll pay in cash or by card.';
  } else if (normalizedPrompt.includes('qué le pongo')) {
    meaning = 'They’re asking what you would like to order.';
  }

  return { meaning, prompt };
}

export default function PracticeChat({ scenario, initialPrompt, startWithMic = false, getReply }) {
  const { addItem } = useTank();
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
  const scroll = useRef(null);
  const nextId = useRef(initialPrompt ? 2 : 1);
  const learnerInputs = useRef([]);
  const lastCoachPrompt = useRef(firstCoachText);
  const coachTimer = useRef(null);
  const micTimer = useRef(null);
  const activeCoach = useRef(null);
  const onMicRef = useRef(null);

  const saveFeedback = (message) => {
    const text = `${scenario.title}: ${message.good} Try next: ${message.improve}`;
    addItem(text, `${scenario.title} · practice`, 'saved');
    setSavedFeedbackIds((current) => new Set(current).add(message.id));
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

  const send = useCallback((text, spoken = false) => {
    const message = text.trim();
    if (!message) return;
    finishCoachSpeech();
    if (micTimer.current) clearInterval(micTimer.current);
    micTimer.current = null;
    setListening(false);
    setTranscript('');

    const userId = nextId.current++;
    const asksForCafeClarification = scenario.title === 'Order at a café'
      && /\b(?:what|where|when|who|why|how|can|could|would|do|does|did|is|are|mean|understand|repeat)\b/i.test(message);
    if (asksForCafeClarification) {
      const clarification = getCafeClarification(lastCoachPrompt.current);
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
              <Txt v="body">{message.meaning}</Txt>
              <Txt v="bodyB">{message.prompt}</Txt>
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
      <InputBar
        onSubmit={send}
        onMic={onMic}
        listening={listening}
        placeholder="Type or speak your reply…"
        accessibilityLabel="Your reply"
      />
    </>
  );
}
