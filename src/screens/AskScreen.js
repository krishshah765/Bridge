import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { colors } from '../theme';
import { Screen, Body, Row, Card, Btn, Pill, IconBtn, Txt, Bubble, BubbleText, InputBar, useToast } from '../components/ui';
import { knowledge, redirectText } from '../data';
import { useTank } from '../store';
import { speak } from '../speech';

export default function AskScreen({ navigation, route }) {
  const [messages, setMessages] = useState([]);
  const [toast, showToast] = useToast();
  const { addItem } = useTank();
  const scroll = useRef(null);

  const answer = (q) => {
    const hit = knowledge.find((k) => k.match.test(q));
    const user = { id: 'u' + Math.random(), from: 'user', text: q };
    const coach = hit ? { id: 'c' + Math.random(), from: 'coach', card: hit } : { id: 'c' + Math.random(), from: 'coach', text: redirectText, choice: true };
    setMessages((m) => [...m, user, coach]);
  };
  const first = route.params?.n;
  useEffect(() => { if (route.params?.query) answer(route.params.query); }, [first]);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80); }, [messages]);

  const save = (text) => showToast(addItem(text) ? 'Saved to your Tank' : 'Already in your Tank');
  const tryIt = () => { showToast('Listening…'); setTimeout(() => showToast('Nice, that sounded close'), 1400); };
  const dismiss = (id) => setMessages((m) => m.map((x) => (x.id === id ? { ...x, choice: false } : x)));

  return (
    <Screen>
      {toast}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Body>
          <Row style={{ gap: 10 }}><IconBtn name="back" label="Back" onPress={() => navigation.goBack()} /><Txt v="h2">Coach</Txt></Row>
          <ScrollView ref={scroll} contentContainerStyle={{ gap: 12, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
            {messages.map((m) => m.from === 'user' ? (
              <Bubble key={m.id} from="user"><BubbleText from="user">{m.text}</BubbleText></Bubble>
            ) : m.card ? (
              <Card key={m.id}>
                <Txt v="label">Say it like this</Txt>
                <Txt v="phrase" style={{ marginTop: 6 }}>{m.card.phrase}</Txt>
                <Txt v="gloss">{m.card.gloss}</Txt>
                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
                <Txt v="label">More natural in a busy café</Txt>
                <Txt v="phrase" style={{ fontSize: 18, marginTop: 5 }}>{m.card.natural}</Txt>
                <Row style={{ gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                  <Btn label="Listen" icon="play" variant="ghost" small onPress={() => speak(m.card.phrase)} />
                  <Btn label="Try it" icon="mic" variant="ghost" small onPress={tryIt} />
                  <Btn label="Save" icon="save" variant="amber" small onPress={() => save(m.card.phrase.replace(/[.,]? por favor\.?$/i, '').replace(/\.$/, ''))} />
                </Row>
              </Card>
            ) : (
              <View key={m.id} style={{ gap: 12 }}>
                <Bubble><BubbleText>{m.text}</BubbleText></Bubble>
                {m.choice ? (
                  <Row style={{ gap: 8 }}>
                    <Pill on label="Yes, rehearse" onPress={() => { dismiss(m.id); navigation.navigate('Session'); }} />
                    <Pill label="Not now" onPress={() => dismiss(m.id)} />
                  </Row>
                ) : null}
              </View>
            ))}
          </ScrollView>
          <InputBar onSubmit={answer} onMic={() => answer('How do I say hello?')} />
        </Body>
      </KeyboardAvoidingView>
    </Screen>
  );
}
