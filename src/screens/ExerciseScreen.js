import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { colors, fonts } from '../theme';
import { Screen, Body, Row, Card, Btn, IconBtn, Txt, Chip, Icon, ProgressBar, MicButton, HintCard } from '../components/ui';
import { exercises } from '../data';
import { useTank } from '../store';

export default function ExerciseScreen({ navigation, route }) {
  const [i, setI] = useState(route.params?.start ?? 0);
  const [listening, setListening] = useState(false);
  const [ok, setOk] = useState(false);
  const [hint, setHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const { pct, removeByText, removeItem, items } = useTank();
  const [selectedItem] = useState(() => items.find((item) => item.id === route.params?.itemId) || null);
  const ex = selectedItem ? {
    title: selectedItem.kind === 'difficult' ? 'Review a difficult moment' : 'Practise a saved expression',
    prompt: selectedItem.kind === 'difficult' ? 'Try saying this expression again, then compare it with the saved version.' : 'Recall and say your saved expression aloud.',
    hint: selectedItem.note || 'Take a moment to say it before revealing the example.',
    tankMatch: selectedItem.text,
  } : exercises[i];
  const exerciseCount = selectedItem ? 1 : exercises.length;

  const onMic = () => {
    if (listening || ok) return;
    setListening(true);
    setTimeout(() => {
      setListening(false);
      setOk(true);
      if (selectedItem) removeItem(selectedItem.id);
      else removeByText(ex.tankMatch);
    }, 1500);
  };
  const next = () => {
    if (selectedItem || i + 1 >= exercises.length) { setFinished(true); return; }
    setI(i + 1); setOk(false); setHint(false);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Body>
        <Row style={{ justifyContent: 'space-between' }}>
          <IconBtn name="x" label="Close" onPress={() => navigation.goBack()} />
          <Txt v="title" style={{ fontSize: 16 }}>{finished ? 'All done' : `Exercise ${i + 1} of ${exerciseCount}`}</Txt>
          <Chip><Text style={{ fontFamily: fonts.bold, fontSize: 13, color: colors.amberDeep }}>Tank {Math.round(pct * 100)}%</Text></Chip>
        </Row>
        <ProgressBar value={finished ? 1 : (i + (ok ? 1 : 0)) / exerciseCount} color={colors.primary} />
        {finished ? (
          <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
            <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 28 }}>
              <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.amber, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={30} color={colors.amberText} /></View>
              <Txt v="h2">Tank down to {Math.round(pct * 100)}%</Txt>
              <Txt v="body" style={{ textAlign: 'center', color: colors.muted }}>You practised the things that tripped you up this week.</Txt>
            </Card>
            <Btn label="Back to Tank" full onPress={() => { navigation.popToTop(); navigation.navigate('Tabs', { screen: 'Tank' }); }} />
          </View>
        ) : (
          <>
            {ex.photo ? (
              <View>
                <Txt v="label" style={{ marginBottom: 8 }}>From your photo</Txt>
                <View style={{ height: 150, borderRadius: 20, backgroundColor: '#CDB988', padding: 22 }}>
                  <View style={{ backgroundColor: '#fff', borderRadius: 8, padding: 12 }}>
                    <Text style={{ fontFamily: fonts.xbold, fontSize: 15, letterSpacing: 0.5, color: colors.text }}>MENÚ DEL DÍA</Text>
                    <Txt v="small" style={{ fontSize: 12, lineHeight: 18, color: colors.text, marginTop: 4 }}>Primer plato · Segundo plato{'\n'}Postre o café · Bebida · 12,50 €</Txt>
                  </View>
                </View>
              </View>
            ) : null}
            <Txt v="h2" style={{ fontSize: 21, lineHeight: 26 }}>{ex.prompt}</Txt>
            {selectedItem ? (
              <Card style={{ gap: 4 }}>
                <Txt v="label">From your Insight Tank</Txt>
                <Txt v="small">{selectedItem.source}</Txt>
              </Card>
            ) : null}
            {hint ? <HintCard text={ex.hint} /> : <Btn label="Show hint" icon="bulb" variant="ghost" small style={{ alignSelf: 'flex-start' }} onPress={() => setHint(true)} />}
            {ok ? (
              <Card style={{ backgroundColor: colors.amberTint, borderColor: '#EBCF8F', gap: 8 }}>
                <Txt v="bodyB">Nice. Compare your attempt with the saved version:</Txt>
                <Txt v="phraseSm">{ex.tankMatch}</Txt>
                <Txt v="small">Voice recognition is simulated; the spoken phrase is not recorded.</Txt>
                <Btn label={selectedItem || i + 1 >= exercises.length ? 'Finish' : 'Next'} small onPress={next} style={{ alignSelf: 'flex-start' }} />
              </Card>
            ) : null}
            <View style={{ flex: 1 }} />
            {!ok ? (
              <View style={{ alignItems: 'center', gap: 8, paddingBottom: 12 }}>
                <MicButton size={72} listening={listening} onPress={onMic} />
                <Txt v="small" style={{ fontFamily: fonts.semibold }}>{listening ? 'Listening…' : 'Tap and say it aloud'}</Txt>
              </View>
            ) : null}
          </>
        )}
      </Body>
    </Screen>
  );
}
