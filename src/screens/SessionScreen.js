import React from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Screen, Body, Row, IconBtn, Txt } from '../components/ui';
import { practiceScenarios } from '../data';
import PracticeChat from '../components/PracticeChat';

export default function SessionScreen({ navigation, route }) {
  const scenario = practiceScenarios[route.params?.scenario] || practiceScenarios.cafe;

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Body>
          <Row style={{ gap: 10 }}>
            <IconBtn name="x" label="Close" onPress={() => navigation.goBack()} />
            <Txt v="title" style={{ flex: 1, fontSize: 17 }}>{scenario.title}</Txt>
          </Row>
          <PracticeChat scenario={scenario} />
        </Body>
      </KeyboardAvoidingView>
    </Screen>
  );
}
