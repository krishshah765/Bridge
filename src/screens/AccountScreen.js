import React from 'react';
import { View, Pressable } from 'react-native';
import { Screen, Body, Row, Card, Txt, Icon } from '../components/ui';
import { colors, fonts } from '../theme';

export default function AccountScreen({ navigation }) {
  return (
    <Screen>
      <Body>
        <Txt v="h1" style={{ fontSize: 26 }}>Account</Txt>

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18 }}>
          <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="person" size={30} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Txt v="title">Your learning profile</Txt>
            <Txt v="small">Personalize your Spanish practice</Txt>
          </View>
        </Card>

        <Txt v="label">Preferences</Txt>
        <Card style={{ paddingVertical: 2 }}>
          <Row style={{ justifyContent: 'space-between', minHeight: 54, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Txt v="body">Learning language</Txt>
            <Txt v="bodyB" style={{ color: colors.primary }}>Spanish</Txt>
          </Row>
          <Row style={{ justifyContent: 'space-between', minHeight: 54 }}>
            <Txt v="body">App language</Txt>
            <Txt v="bodyB" style={{ color: colors.primary }}>English</Txt>
          </Row>
        </Card>

        <Pressable
          onPress={() => navigation.getParent()?.navigate('Onboarding', { edit: true })}
          accessibilityRole="button"
          accessibilityLabel="Edit learning priorities"
        >
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="flag" size={22} color={colors.primary} />
            <View style={{ flex: 1, gap: 3 }}>
              <Txt v="bodyB">Learning priorities</Txt>
              <Txt v="small">Edit situations that matter to you</Txt>
            </View>
            <Icon name="chev" size={18} color={colors.muted} />
          </Card>
        </Pressable>

        <Txt v="label">Your data</Txt>
        <Pressable
          onPress={() => navigation.navigate('Tank')}
          accessibilityRole="button"
          accessibilityLabel="Manage your Insight Tank"
        >
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="tank" size={22} color={colors.primary} />
            <View style={{ flex: 1, gap: 3 }}>
              <Txt v="bodyB">Insight Tank</Txt>
              <Txt v="small">Manage your saved practice insights</Txt>
            </View>
            <Icon name="chev" size={18} color={colors.muted} />
          </Card>
        </Pressable>
        <Pressable
          onPress={() => navigation.getParent()?.navigate('Privacy')}
          accessibilityRole="button"
          accessibilityLabel="Open privacy and data controls"
        >
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="lock" size={22} color={colors.primary} />
            <View style={{ flex: 1, gap: 3 }}>
              <Txt v="bodyB">Privacy and data</Txt>
              <Txt v="small">Choose what can be saved and delete items</Txt>
            </View>
            <Icon name="chev" size={18} color={colors.muted} />
          </Card>
        </Pressable>

        <Txt v="small" style={{ textAlign: 'center', fontFamily: fonts.medium }}>
          Account settings are a preview and aren’t connected to a sign-in yet.
        </Txt>
      </Body>
    </Screen>
  );
}
