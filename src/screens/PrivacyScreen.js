import React from 'react';
import { Alert, Pressable, ScrollView, Switch, View } from 'react-native';
import { colors, fonts } from '../theme';
import { Screen, Body, Row, Card, Icon, IconBtn, Txt } from '../components/ui';
import { useTank } from '../store';

const contributionTypes = [
  { key: 'expressions', title: 'Saved expressions', detail: 'Phrases you explicitly save from Coach practice.' },
  { key: 'difficulties', title: 'Difficult moments', detail: 'Conversation moments you explicitly mark for practice.' },
  { key: 'photos', title: 'Photos you choose', detail: 'Photo import is not available in this prototype.' },
];

export default function PrivacyScreen({ navigation }) {
  const { items, contributions, setContributions, removeItem, clearAll } = useTank();
  const changePermission = (key, value) => setContributions((current) => ({ ...current, [key]: value }));

  const confirmClear = () => Alert.alert(
    'Clear your Insight Tank?',
    'This permanently removes all saved expressions, difficulties and photos from this prototype.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear all', style: 'destructive', onPress: clearAll },
    ],
  );

  return (
    <Screen edges={['top', 'bottom']}>
      <Body>
        <Row style={{ gap: 10 }}>
          <IconBtn name="back" label="Back to Insight Tank" onPress={() => navigation.goBack()} />
          <Txt v="h2" style={{ flex: 1 }}>Privacy and data</Txt>
        </Row>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
          <Card style={{ gap: 6, backgroundColor: colors.tint, borderColor: colors.tint }}>
            <Txt v="bodyB">You choose what is saved</Txt>
            <Txt v="body">Conversations and personal information are not collected. Only items you explicitly save appear in your Tank. Turning a permission off stops future saves; it does not delete items already there.</Txt>
          </Card>

          <Txt v="label">Contribution permissions</Txt>
          <Card style={{ paddingVertical: 2 }}>
            {contributionTypes.map((type, index) => (
              <Row key={type.key} style={{ justifyContent: 'space-between', gap: 12, minHeight: 72, borderBottomWidth: index === contributionTypes.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt v="bodyB">{type.title}</Txt>
                  <Txt v="small">{type.detail}</Txt>
                </View>
                <Switch
                  value={contributions[type.key]}
                  onValueChange={(value) => changePermission(type.key, value)}
                  trackColor={{ true: colors.primary }}
                  accessibilityLabel={`Allow saving ${type.title.toLowerCase()}`}
                />
              </Row>
            ))}
          </Card>

          <Txt v="label">Saved material ({items.length})</Txt>
          <Card style={{ paddingVertical: 2 }}>
            {items.length === 0 ? <Txt v="body" style={{ paddingVertical: 14 }}>Your Tank is empty. Nothing is being stored.</Txt> : null}
            {items.map((item, index) => (
              <Row key={item.id} style={{ alignItems: 'flex-start', gap: 10, paddingVertical: 12, borderBottomWidth: index === items.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt v="bodyB">{item.text}</Txt>
                  <Txt v="small">{item.kind === 'difficult' ? 'Difficult moment' : item.kind === 'photo' ? 'Saved photo' : item.kind === 'personal' ? 'Personal entry' : 'Saved expression'} · {item.source}</Txt>
                  {item.note ? <Txt v="small">Note: {item.note}</Txt> : null}
                </View>
                <Pressable
                  onPress={() => removeItem(item.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete saved item: ${item.text}`}
                  style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name="x" size={18} color={colors.critical} />
                </Pressable>
              </Row>
            ))}
          </Card>

          <Pressable onPress={confirmClear} accessibilityRole="button" accessibilityLabel="Clear all saved material" style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Txt v="bodyB" style={{ color: colors.critical }}>Clear all saved material</Txt>
          </Pressable>
          <Txt v="small" style={{ textAlign: 'center', fontFamily: fonts.medium }}>Photo selection and camera permissions are not connected in this prototype.</Txt>
        </ScrollView>
      </Body>
    </Screen>
  );
}