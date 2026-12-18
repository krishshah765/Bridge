import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform, Animated, Easing } from 'react-native';
import { colors, fonts } from '../theme';
import { Screen, Body, Card, Btn, Chip, Icon, Txt, Row, InputBar, IconBtn } from '../components/ui';
import PracticeChat from '../components/PracticeChat';
import { useTank } from '../store';
import { knowledge, practiceScenarios, redirectText, scenarioForSituation, situationOptions } from '../data';

export default function HomeScreen({ navigation }) {
  const { pct, priorities } = useTank();
  const [activeScenario, setActiveScenario] = useState(null);
  const [initialPrompt, setInitialPrompt] = useState(null);
  const [startWithMic, setStartWithMic] = useState(false);
  const contentTransition = useRef(new Animated.Value(1)).current;
  const hasMounted = useRef(false);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const suggestions = priorities.length
    ? priorities.slice(0, 3)
    : situationOptions.filter((situation) => ['bank', 'restaurants', 'transport'].includes(situation.id)).map((situation) => ({ ...situation, confidence: null }));
  const openPriorities = () => navigation.getParent()?.getParent()?.navigate('Onboarding', { edit: true });
  const startFromPrompt = (query) => {
    const answer = knowledge.find((entry) => entry.match.test(query));
    setActiveScenario(practiceScenarios[answer?.scenario || 'coach']);
    setInitialPrompt({ text: query, reply: answer ? `${answer.phrase}\n${answer.gloss}` : redirectText });
    setStartWithMic(false);
  };

  const start = (scenarioKey) => {
    setActiveScenario(scenarioForSituation(scenarioKey) || practiceScenarios[scenarioKey] || practiceScenarios.coach);
    setInitialPrompt(null);
    setStartWithMic(false);
  };

  const closePractice = () => {
    setActiveScenario(null);
    setInitialPrompt(null);
    setStartWithMic(false);
  };

  const startMicPractice = () => {
    setActiveScenario(practiceScenarios.cafe);
    setInitialPrompt(null);
    setStartWithMic(true);
  };

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return undefined;
    }

    contentTransition.setValue(0);
    const animation = Animated.timing(contentTransition, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [activeScenario, contentTransition]);

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Body>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          {activeScenario ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <IconBtn
                name="back"
                label="Back to practice suggestions"
                onPress={closePractice}
              />
              <Txt v="title" style={{ flex: 1, fontSize: 17 }}>{activeScenario.title}</Txt>
            </View>
          ) : (
            <Text style={{ fontFamily: fonts.xbold, fontSize: 20, color: colors.primary, letterSpacing: -0.3 }}>Bridge</Text>
          )}
          <Pressable2 onPress={() => navigation.navigate('Tank')}>
            <Chip><Icon name="tank" size={18} color={colors.amberDeep} /><Text style={{ fontFamily: fonts.bold, fontSize: 13, color: colors.amberDeep }}>Tank {Math.round(pct * 100)}%</Text></Chip>
          </Pressable2>
        </View>
        <Animated.View
          style={{
            flex: 1,
            opacity: contentTransition,
            transform: [{ translateY: contentTransition.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
          }}
        >
        {activeScenario ? (
          <>
            <PracticeChat
              key={activeScenario.title}
              scenario={activeScenario}
              initialPrompt={initialPrompt}
              startWithMic={startWithMic}
            />
          </>
        ) : (
          <>
            <View style={{ gap: 8 }}>
              <View>
                <Txt v="small" style={{ fontSize: 15 }}>{greeting}</Txt>
                <Txt v="h1">What shall we practise today?</Txt>
              </View>
              <Row style={{ justifyContent: 'space-between', minHeight: 40 }}>
                <Txt v="label">Chosen by importance</Txt>
                <Pressable onPress={openPriorities} accessibilityRole="button" accessibilityLabel="Edit learning priorities" style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 }}>
                  <Text style={{ fontFamily: fonts.bold, fontSize: 13, color: colors.primary }}>Edit priorities</Text>
                </Pressable>
              </Row>
            </View>
            <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
              {suggestions.map((suggestion, index) => {
                const scenario = scenarioForSituation(suggestion.id) || practiceScenarios.coach;
                return index === 0 ? (
                  <Card key={suggestion.id} hero>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 }}>
                      <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: '#fff' }}>Priority 1 · {suggestion.confidence ? `Confidence ${suggestion.confidence}/5` : 'Suggested practice'}</Text>
                    </View>
                    <Text style={{ fontFamily: fonts.xbold, fontSize: 20, color: '#fff', marginTop: 8 }}>{scenario.title}</Text>
                    <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: '#fff', opacity: 0.92, lineHeight: 19, marginTop: 3 }}>{suggestion.description || 'Rehearse a conversation that matters to you.'}</Text>
                    <View style={{ marginTop: 12, alignSelf: 'flex-start' }}><Btn label="Start" icon="play" iconRight variant="light" small onPress={() => start(suggestion.id)} /></View>
                  </Card>
                ) : (
                  <Card key={suggestion.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <View style={{ flex: 1, gap: 3 }}><Txt v="title">{scenario.title}</Txt><Txt v="small">Priority {index + 1}{suggestion.confidence ? ` · Confidence ${suggestion.confidence}/5` : ''}</Txt></View>
                    <Btn label="Start" variant="ghost" small onPress={() => start(suggestion.id)} />
                  </Card>
                );
              })}
            </ScrollView>
            <InputBar
              onSubmit={startFromPrompt}
              onMic={startMicPractice}
              placeholder="Ask or practise Spanish…"
            />
          </>
        )}
        </Animated.View>
      </Body>
      </KeyboardAvoidingView>
    </Screen>
  );
}
function Pressable2({ onPress, children }) { return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Open Insight Tank">{children}</Pressable>; }
