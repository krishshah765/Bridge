import React from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Screen, Body, Row, Card, IconBtn, Txt } from '../components/ui';
import PracticeChat from '../components/PracticeChat';
import { practiceScenarios } from '../data';

function getCoachReply(text, turn) {
  const reply = text.toLowerCase();
  if (turn === 0) {
    const feedback = /deposit|ingres|dinero|cuenta/.test(reply)
      ? '¡Muy bien! Para poner dinero en tu cuenta, también puedes decir: “Quisiera hacer un depósito.”'
      : '¡Entiendo! En el banco puedes decir: “Quisiera hacer un depósito.”';
    return `${feedback} ¿A nombre de quién está la cuenta?`;
  }
  if (turn === 1) {
    const feedback = /me llamo|soy |nombre/.test(reply)
      ? '¡Perfecto, te has presentado con claridad!'
      : '¡Bien! Para dar tu nombre, puedes decir: “Me llamo…”';
    return `${feedback} ¿Quieres depositar o retirar dinero?`;
  }
  if (turn === 2) {
    const feedback = /retir|sacar/.test(reply)
      ? '¡Muy bien! Para retirar dinero, puedes decir: “Quisiera retirar dinero.”'
      : '¡Muy bien! “Quisiera hacer un depósito” es una forma natural de pedirlo.';
    return `${feedback} ¿Tienes tu identificación?`;
  }
  if (turn === 3) {
    return '¡Buen trabajo! Ya has practicado cómo explicar lo que necesitas, dar tu nombre y hablar de un depósito. ¿Hay algo más que necesites?';
  }
  return '¡Muy bien! Intenta usar una frase completa en español. ¿Qué más le dirías a la persona del banco?';
}

export default function RecapScreen({ navigation }) {
  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Body>
          <Row style={{ gap: 10 }}>
            <IconBtn name="back" label="Back" onPress={() => navigation.goBack()} />
            <Txt v="h2" style={{ flex: 1 }}>Your week in Spanish</Txt>
          </Row>

          <Card style={{ gap: 10 }}>
            <Txt v="label">Your weekly summary</Txt>
            <View style={{ gap: 3 }}>
              <Txt v="bodyB">Went well</Txt>
              <Txt v="body">Café ordering felt smoother after three conversations.</Txt>
            </View>
            <View style={{ gap: 3 }}>
              <Txt v="bodyB">Keep practising</Txt>
              <Txt v="body">Giving your name and using “depositar” at the bank.</Txt>
            </View>
          </Card>

          <Txt v="label">Practice with your coach</Txt>
          <PracticeChat
            scenario={practiceScenarios.bank}
            getReply={getCoachReply}
          />
        </Body>
      </KeyboardAvoidingView>
    </Screen>
  );
}
