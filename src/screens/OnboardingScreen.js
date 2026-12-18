import React, { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { colors } from '../theme';
import { Screen, Body, Row, Card, Btn, Icon, IconBtn, Txt } from '../components/ui';
import { situationOptions } from '../data';
import { useTank } from '../store';

const steps = ['Welcome', 'Choose situations', 'Set priorities', 'Confidence', 'Ready'];

export default function OnboardingScreen({ navigation, route }) {
  const editing = route.params?.edit === true;
  const { priorities, setPriorities, setOnboardingComplete } = useTank();
  const [step, setStep] = useState(editing ? 1 : 0);
  const [draggingId, setDraggingId] = useState(null);
  const priorityLayouts = useRef({});

  const toggleSituation = (situation) => {
    setPriorities((current) => {
      const selected = current.some((item) => item.id === situation.id);
      if (selected) return current.filter((item) => item.id !== situation.id);
      return [...current, { ...situation, confidence: 3 }];
    });
  };

  const movePriority = (index, destination) => {
    if (destination < 0 || destination >= priorities.length || index === destination) return;
    setPriorities((current) => {
      const reordered = [...current];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(destination, 0, moved);
      return reordered;
    });
  };

  const setConfidence = (id, confidence) => {
    setPriorities((current) => current.map((item) => item.id === id ? { ...item, confidence } : item));
  };

  const finish = () => {
    setOnboardingComplete(true);
    if (editing) navigation.goBack();
    else navigation.replace('Tabs');
  };

  const skip = () => {
    setOnboardingComplete(true);
    navigation.replace('Tabs');
  };

  const advance = () => {
    if ((step === 1 || step === 2) && priorities.length === 0) return;
    if (step === 4) finish();
    else setStep((current) => Math.min(4, current + 1));
  };

  const cannotContinue = (step === 1 || step === 2) && priorities.length === 0;

  const heading = step === 0 ? 'Conversations that matter to you' :
    step === 1 ? 'Where would you like to feel ready?' :
      step === 2 ? 'What matters most right now?' :
        step === 3 ? 'How confident do you feel?' : 'Your Coach is ready';

  return (
    <Screen edges={['top', 'bottom']}>
      <Body style={{ paddingTop: 12, paddingBottom: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          {step > (editing ? 1 : 0) ? (
            <IconBtn name="back" label="Go to previous onboarding step" onPress={() => setStep((current) => current - 1)} />
          ) : <View style={{ width: 44, height: 44 }} />}
          <Txt v="label">{editing ? 'Learning priorities' : steps[step]}</Txt>
          {editing ? (
            <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Cancel editing priorities" style={{ minWidth: 56, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
              <Txt v="bodyB" style={{ color: colors.primary }}>Cancel</Txt>
            </Pressable>
          ) : (
            <Pressable onPress={skip} accessibilityRole="button" accessibilityLabel="Skip onboarding for now" style={{ minWidth: 56, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
              <Txt v="bodyB" style={{ color: colors.primary }}>Skip</Txt>
            </Pressable>
          )}
        </Row>

        <View style={{ gap: 6 }}>
          <Txt v="h1" style={{ fontSize: 26 }}>{heading}</Txt>
          <Txt v="body" style={{ color: colors.muted }}>
            {step === 0 ? 'Bridge is your language coach for real-world conversations. Choose the situations that matter to you and your practice suggestions will adapt.' :
              step === 1 ? 'Select all the situations you want to prepare for. You can change these whenever your plans change.' :
                step === 2 ? 'Consider both how important the situation feels and how often it comes up. Give more weight to what matters most right now; an upcoming appointment can still rank above a frequent everyday conversation.' :
                  step === 3 ? 'This helps your Coach offer the right amount of support. Your confidence can be different for every situation.' :
                    'Your highest priorities will shape the practice suggestions on Home. You can revisit this profile any time in Settings.'}
          </Txt>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingVertical: 4 }} showsVerticalScrollIndicator={false}>
          {step === 0 ? (
            <Card style={{ gap: 12, backgroundColor: colors.tint, borderColor: colors.tint }}>
              <Icon name="chat" size={28} color={colors.primary} />
              <Txt v="title">Prepare, practise, remember</Txt>
              <Txt v="body">Rehearse a real situation with the Coach, save phrases you want to revisit, then practise them again in your Insight Tank.</Txt>
            </Card>
          ) : null}

          {step === 1 ? situationOptions.map((situation) => {
            const selected = priorities.some((item) => item.id === situation.id);
            return (
              <Pressable
                key={situation.id}
                onPress={() => toggleSituation(situation)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${situation.title}. ${situation.description}`}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: selected ? colors.tint : colors.surface, borderColor: selected ? colors.primary : colors.border }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? colors.primary : colors.bg, borderWidth: selected ? 0 : 1, borderColor: colors.border }}>
                    {selected ? <Icon name="check" size={18} color="#fff" /> : null}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt v="bodyB">{situation.title}</Txt>
                    <Txt v="small">{situation.description}</Txt>
                  </View>
                </Card>
              </Pressable>
            );
          }) : null}

          {step === 2 ? priorities.map((item, index) => (
            <DraggablePriorityCard
              key={item.id}
              item={item}
              index={index}
              priorities={priorities}
              layouts={priorityLayouts}
              onMove={movePriority}
              draggingId={draggingId}
              setDraggingId={setDraggingId}
            />
          )) : null}

          {step === 3 ? priorities.map((item) => (
            <Card key={item.id} style={{ gap: 8 }}>
              <Txt v="bodyB">{item.title}</Txt>
              <Row style={{ justifyContent: 'space-between', gap: 4 }}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Pressable
                    key={value}
                    onPress={() => setConfidence(item.id, value)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: item.confidence === value }}
                    accessibilityLabel={`Confidence ${value} of 5 for ${item.title}`}
                    style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: item.confidence === value ? colors.primary : colors.bg, borderWidth: 1, borderColor: item.confidence === value ? colors.primary : colors.border }}
                  >
                    <Txt v="bodyB" style={{ color: item.confidence === value ? '#fff' : colors.text }}>{value}</Txt>
                  </Pressable>
                ))}
              </Row>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt v="small">Not confident yet</Txt><Txt v="small">Very confident</Txt>
              </Row>
            </Card>
          )) : null}

          {step === 4 ? (
            <Card style={{ gap: 12 }}>
              <Txt v="label">Your priorities</Txt>
              {priorities.map((item, index) => (
                <Row key={item.id} style={{ gap: 10, borderBottomWidth: index === priorities.length - 1 ? 0 : 1, borderBottomColor: colors.border, paddingVertical: 6 }}>
                  <Txt v="bodyB" style={{ color: colors.primary, width: 28 }}>#{index + 1}</Txt>
                  <Txt v="body" style={{ flex: 1 }}>{item.title}</Txt>
                  <Txt v="small">Confidence {item.confidence}/5</Txt>
                </Row>
              ))}
              <Txt v="body">Your Coach will use these priorities to personalize suggestions. Nothing from your conversations is saved unless you choose to save it.</Txt>
            </Card>
          ) : null}
        </ScrollView>

        <View style={{ gap: 8 }}>
          {step === 1 && priorities.length === 0 ? <Txt v="small">Choose at least one situation to continue.</Txt> : null}
          {step === 2 && priorities.length === 0 ? <Txt v="small">Go back and select a situation first.</Txt> : null}
          <Btn
            label={step === 0 ? 'Get started' : step === 4 ? (editing ? 'Save priorities' : 'Start practising') : step === 3 ? 'See my priorities' : 'Continue'}
            full
            onPress={advance}
            disabled={cannotContinue}
          />
        </View>
      </Body>
    </Screen>
  );
}

function DraggablePriorityCard({ item, index, priorities, layouts, onMove, draggingId, setDraggingId }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const current = useRef({});
  current.current = { item, index, priorities, layouts, onMove, setDraggingId };
  const startDrag = () => {
    setDraggingId(item.id);
    translateY.setValue(0);
  };
  const finishDrag = (distance) => {
    const { item: draggedItem, index: fromIndex, priorities: currentPriorities, layouts: currentLayouts, onMove: reorder, setDraggingId: finish } = current.current;
    const draggedLayout = currentLayouts.current[draggedItem.id];
    if (draggedLayout) {
      const draggedCenter = draggedLayout.y + draggedLayout.height / 2 + distance;
      let destination = fromIndex;
      let nearestDistance = Infinity;
      currentPriorities.forEach((priority, priorityIndex) => {
        const layout = currentLayouts.current[priority.id];
        if (!layout) return;
        const distanceToPriority = Math.abs(draggedCenter - (layout.y + layout.height / 2));
        if (distanceToPriority < nearestDistance) {
          nearestDistance = distanceToPriority;
          destination = priorityIndex;
        }
      });
      reorder(fromIndex, destination);
    }
    translateY.setValue(0);
    finish(null);
  };
  const cancelDrag = () => {
    translateY.setValue(0);
    current.current.setDraggingId(null);
  };
  const panResponder = useRef(null);
  if (!panResponder.current) {
    panResponder.current = PanResponder.create({
      onStartShouldSetPanResponderCapture: () => true,
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: (_, gesture) => Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3,
      onPanResponderGrant: startDrag,
      onPanResponderMove: (_, gesture) => translateY.setValue(gesture.dy),
      onPanResponderRelease: (_, gesture) => finishDrag(gesture.dy),
      onPanResponderTerminate: cancelDrag,
      onPanResponderTerminationRequest: () => false,
    });
  }
  const isDragging = draggingId === item.id;

  return (
    <Animated.View
      onLayout={(event) => { layouts.current[item.id] = event.nativeEvent.layout; }}
      style={{ zIndex: isDragging ? 1 : 0, opacity: isDragging ? 0.9 : 1, transform: [{ translateY }] }}
    >
      <Card style={{ gap: 8, borderColor: isDragging ? colors.primary : colors.border }}>
        <Row style={{ gap: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Txt v="bodyB" style={{ color: '#fff' }}>{index + 1}</Txt>
          </View>
          <View style={{ flex: 1 }}><Txt v="bodyB">{item.title}</Txt><Txt v="small">Importance rank</Txt></View>
          <View
            {...panResponder.panHandlers}
            collapsable={false}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`Reorder ${item.title}, currently priority ${index + 1}`}
            accessibilityHint="Hold and drag to change the importance order."
            accessibilityActions={[{ name: 'increment', label: 'Move up' }, { name: 'decrement', label: 'Move down' }]}
            onAccessibilityAction={(event) => {
              const destination = index + (event.nativeEvent.actionName === 'increment' ? -1 : 1);
              onMove(index, destination);
            }}
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: isDragging ? colors.tint : colors.bg, touchAction: 'none' }}
          >
            <Icon name="grip" size={20} color={colors.muted} />
          </View>
        </Row>
      </Card>
    </Animated.View>
  );
}