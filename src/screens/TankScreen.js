import React, { useState } from 'react';
import { View, Text, ScrollView, Modal, Switch, Alert, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { colors, fonts } from '../theme';
import { Screen, Body, Row, Card, Btn, Txt, Tag, Icon, Jar } from '../components/ui';
import { useTank } from '../store';

export default function TankScreen({ navigation }) {
  const { items, pct, photosOn, setPhotosOn, clearAll, reset, addItem } = useTank();
  const [sheet, setSheet] = useState(false);
  const [addSheet, setAddSheet] = useState(false);
  const [writingInsight, setWritingInsight] = useState(false);
  const [insightText, setInsightText] = useState('');
  const [filterMenu, setFilterMenu] = useState(false);
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Pictures', 'Saved from Coach', 'Personal entries'];
  const filteredItems = items.filter((item) => {
    if (filter === 'Pictures') return item.kind === 'photo';
    if (filter === 'Saved from Coach') return item.kind === 'saved';
    if (filter === 'Personal entries') return item.kind !== 'photo' && item.kind !== 'saved';
    return true;
  });
  const closeAddSheet = () => {
    setAddSheet(false);
  };
  const closeWritingInsight = () => {
    setWritingInsight(false);
    setInsightText('');
  };
  const saveInsight = () => {
    const text = insightText.trim();
    if (!text) return;
    if (!addItem(text, 'Personal entry · now', 'personal')) {
      Alert.alert('Already in your tank', 'This insight is already saved.');
      return;
    }
    closeWritingInsight();
  };

  return (
    <Screen>
      <Body>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt v="h1" style={{ fontSize: 26 }}>Insight Tank</Txt>
          <Pressable
            onPress={() => setAddSheet(true)}
            accessibilityRole="button"
            accessibilityLabel="Add an insight"
            style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
          >
            <Icon name="plus" size={22} color={colors.primary} />
          </Pressable>
        </Row>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 22 }}>
          <Jar pct={pct} width={104} id="tankjar" />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.xbold, fontSize: 32, letterSpacing: -0.5, color: colors.text }}>{Math.round(pct * 100)}%</Text>
            <Txt v="small" style={{ fontSize: 14, lineHeight: 20 }}>{items.length} items collected. Practise them in your weekly recap to empty the tank.</Txt>
          </View>
        </Card>
        <Row style={{ justifyContent: 'space-between', zIndex: 1 }}>
          <Txt v="label">In your tank</Txt>
          <Pressable
            onPress={() => setFilterMenu(true)}
            accessibilityRole="button"
            accessibilityLabel={`Filter tank entries. Currently ${filter}`}
            accessibilityState={{ expanded: filterMenu }}
            style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}
          >
            <Txt v="small" style={{ fontFamily: fonts.semibold, color: colors.text }}>{filter}</Txt>
            <Icon name="chev" size={14} color={colors.muted} />
          </Pressable>
        </Row>
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          <Card style={{ paddingVertical: 2 }}>
            {filteredItems.length === 0 ? (
              <Txt v="body" style={{ paddingVertical: 14 }}>
                {items.length === 0 ? 'Your tank is empty. Save phrases from the Coach to fill it.' : 'No entries in this filter yet.'}
              </Txt>
            ) : null}
            {filteredItems.map((it, i) => (
              <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: i === filteredItems.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
                {it.kind === 'photo' ? <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: '#C9B88D' }} /> : null}
                <View style={{ flex: 1 }}>
                  <Txt v="bodyB" style={{ fontSize: 16 }}>{it.text}</Txt>
                  <Txt v="small">{it.source}</Txt>
                </View>
                <Tag
                  amber={it.kind === 'difficult'}
                  label={it.kind === 'difficult' ? 'Difficult' : it.kind === 'photo' ? 'Photo' : it.kind === 'personal' ? 'Personal' : 'Saved'}
                />
              </View>
            ))}
          </Card>
        </ScrollView>
        <Pressable onPress={() => setSheet(true)} accessibilityRole="button" style={{ flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 44 }}>
          <Icon name="lock" size={16} color={colors.primary} />
          <Text style={{ fontFamily: fonts.bold, fontSize: 13.5, color: colors.primary }}>Manage what goes in your tank</Text>
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('Recap')}
          accessibilityRole="button"
          accessibilityLabel="Start weekly recap. 2 week streak."
          style={({ pressed }) => ({
            height: 52,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            paddingHorizontal: 16,
            borderRadius: 14,
            backgroundColor: colors.amber,
            opacity: pressed ? 0.85 : 1,
            marginBottom: 12,
          })}
        >
          <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.amberText }}>Start weekly recap</Text>
          <View style={{ height: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 7, borderRadius: 8, backgroundColor: colors.amberTint }}>
            <Icon name="bolt" size={12} color={colors.amberDeep} />
            <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: colors.amberDeep }}>2</Text>
          </View>
        </Pressable>
      </Body>

      {writingInsight ? (
        <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.35)' }}>
          <KeyboardAvoidingView
            style={{ flex: 1, justifyContent: 'flex-end' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
            >
              <View style={{ maxHeight: '85%', backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt v="h2">Write an insight</Txt>
                  <Pressable onPress={closeWritingInsight} accessibilityRole="button" accessibilityLabel="Close">
                    <Txt v="bodyB" style={{ color: colors.primary }}>Close</Txt>
                  </Pressable>
                </Row>
                <TextInput
                  value={insightText}
                  onChangeText={setInsightText}
                  placeholder="What would you like to remember?"
                  placeholderTextColor={colors.muted}
                  multiline
                  autoFocus
                  accessibilityLabel="Write a personal insight"
                  style={{ minHeight: 112, maxHeight: 180, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 14, fontFamily: fonts.medium, fontSize: 15, color: colors.text, textAlignVertical: 'top' }}
                />
                <Btn label="Save insight" full onPress={saveInsight} />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      ) : null}

      <Modal visible={filterMenu} transparent animationType="fade" onRequestClose={() => setFilterMenu(false)}>
        <Pressable onPress={() => setFilterMenu(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.12)' }}>
          <View style={{ position: 'absolute', top: 145, right: 20, minWidth: 190, padding: 6, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, elevation: 5 }}>
            {filters.map((option) => (
              <Pressable
                key={option}
                onPress={() => { setFilter(option); setFilterMenu(false); }}
                accessibilityRole="button"
                accessibilityState={{ selected: filter === option }}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: filter === option ? colors.tint : 'transparent' }}
              >
                <Txt v="body" style={{ fontFamily: filter === option ? fonts.bold : fonts.medium, color: filter === option ? colors.primary : colors.text }}>{option}</Txt>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={addSheet} transparent animationType="slide" onRequestClose={closeAddSheet}>
        <KeyboardAvoidingView
          style={{ flex: 1, justifyContent: 'flex-end' }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
            >
              <View style={{ maxHeight: '85%', backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt v="h2">{writingInsight ? 'Write an insight' : 'Add to your tank'}</Txt>
                  <Pressable onPress={closeAddSheet} accessibilityRole="button" accessibilityLabel="Close">
                    <Txt v="bodyB" style={{ color: colors.primary }}>Close</Txt>
                  </Pressable>
                </Row>
                <Pressable
                  onPress={() => { setAddSheet(false); setWritingInsight(true); }}
                  accessibilityRole="button"
                  style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.surface }}
                >
                  <Icon name="book" size={20} color={colors.primary} />
                  <Txt v="bodyB">Write an insight</Txt>
                </Pressable>
                <Pressable
                  onPress={() => Alert.alert('Recording unavailable', 'Voice recording is not enabled yet.')}
                  accessibilityRole="button"
                  style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.surface }}
                >
                  <Icon name="mic" size={20} color={colors.primary} />
                  <Txt v="bodyB">Record an insight</Txt>
                </Pressable>
                <Pressable
                  onPress={() => Alert.alert('Camera unavailable', 'Taking a picture is not enabled yet.')}
                  accessibilityRole="button"
                  style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.surface }}
                >
                  <Icon name="photo" size={20} color={colors.primary} />
                  <Txt v="bodyB">Take a picture of an insight</Txt>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 14 }}>
            <Txt v="h2">What goes in your tank</Txt>
            <Txt v="body" style={{ color: colors.muted }}>Nothing is collected unless you switch it on. You can delete anything at any time.</Txt>
            <Card style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between', minHeight: 44 }}><View style={{ flex: 1 }}><Txt v="bodyB">Saved expressions</Txt><Txt v="small">From Coach and sessions</Txt></View><Switch value trackColor={{ true: colors.primary }} /></Row>
              <Row style={{ justifyContent: 'space-between', minHeight: 44 }}><View style={{ flex: 1 }}><Txt v="bodyB">Photos I choose</Txt><Txt v="small">Only places where Spanish is spoken. Stays on this device.</Txt></View><Switch value={photosOn} onValueChange={setPhotosOn} trackColor={{ true: colors.primary }} /></Row>
            </Card>
            <Btn label="Done" full onPress={() => setSheet(false)} />
            <Pressable onPress={() => Alert.alert('Delete everything?', 'This clears your whole tank.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { clearAll(); setSheet(false); } }])} style={{ alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 14, color: colors.critical }}>Delete everything</Text>
            </Pressable>
            <Pressable onPress={() => { reset(); setSheet(false); }} style={{ alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.muted }}>Reset demo data</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
