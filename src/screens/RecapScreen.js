import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { colors } from '../theme';
import { Screen, Body, Row, Card, IconBtn, Txt } from '../components/ui';
import { useTank } from '../store';

export default function RecapScreen({ navigation }) {
  const { items } = useTank();
  const weekStart = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = items.filter((item) => !item.createdAt || item.createdAt >= weekStart);
  const expressions = thisWeek.filter((item) => item.kind === 'saved');
  const difficulties = thisWeek.filter((item) => item.kind === 'difficult');
  const difficultyGroups = difficulties.reduce((groups, item) => {
    const key = item.text.trim().toLowerCase();
    const group = groups.get(key) || { ...item, count: 0 };
    group.count += 1;
    groups.set(key, group);
    return groups;
  }, new Map());
  const recurring = [...difficultyGroups.values()].sort((first, second) => second.count - first.count);

  return (
    <Screen edges={['top', 'bottom']}>
      <Body>
        <Row style={{ gap: 10 }}>
          <IconBtn name="back" label="Back to Insight Tank" onPress={() => navigation.goBack()} />
          <Txt v="h2" style={{ flex: 1 }}>Your week in Spanish</Txt>
        </Row>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
          <Card style={{ gap: 8 }}>
            <Txt v="label">Weekly summary</Txt>
            <Txt v="body">{expressions.length} expression{expressions.length === 1 ? '' : 's'} saved and {difficulties.length} difficult moment{difficulties.length === 1 ? '' : 's'} marked this week.</Txt>
            <View style={{ gap: 3 }}>
              <Txt v="bodyB">Areas to practise</Txt>
              <Txt v="body">{recurring.length ? recurring.slice(0, 3).map((item) => item.text).join(' · ') : 'No difficulties marked yet. Save a moment during Coach practice to guide your next exercise.'}</Txt>
            </View>
          </Card>

          <Txt v="label">Expressions saved this week</Txt>
          <Card style={{ paddingVertical: 2 }}>
            {expressions.length === 0 ? <Txt v="body" style={{ paddingVertical: 14 }}>No expressions saved this week. Save a phrase in Coach practice to review it here.</Txt> : null}
            {expressions.map((item, index) => (
              <View key={item.id} style={{ minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: index === expressions.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt v="bodyB">{item.text}</Txt>
                  {item.note ? <Txt v="small">Note: {item.note}</Txt> : <Txt v="small">{item.source}</Txt>}
                </View>
                <ExerciseLink onPress={() => navigation.navigate('Exercise', { itemId: item.id })} label="Practise expression" />
              </View>
            ))}
          </Card>

          <Txt v="label">Difficult moments</Txt>
          <Card style={{ paddingVertical: 2 }}>
            {recurring.length === 0 ? <Txt v="body" style={{ paddingVertical: 14 }}>Mark a Coach reply as difficult and it will appear here with a linked exercise.</Txt> : null}
            {recurring.map((item, index) => (
              <View key={`${item.id}-${item.text}`} style={{ minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: index === recurring.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt v="bodyB">{item.text}</Txt>
                  <Txt v="small">{item.count > 1 ? `Marked difficult ${item.count} times` : 'Marked difficult this week'}</Txt>
                </View>
                <ExerciseLink onPress={() => navigation.navigate('Exercise', { itemId: item.id })} label="Practise difficulty" />
              </View>
            ))}
          </Card>
        </ScrollView>
      </Body>
    </Screen>
  );
}

function ExerciseLink({ onPress, label }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.tint }}>
      <Txt v="bodyB" style={{ color: colors.primary, fontSize: 13 }}>Practise</Txt>
    </Pressable>
  );
}
