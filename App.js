import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold, DMSans_800ExtraBold } from '@expo-google-fonts/dm-sans';

import { colors, fonts } from './src/theme';
import { TankProvider, useTank } from './src/store';
import { Icon } from './src/components/ui';
import HomeScreen from './src/screens/HomeScreen';
import AskScreen from './src/screens/AskScreen';
import AccountScreen from './src/screens/AccountScreen';
import SessionScreen from './src/screens/SessionScreen';
import TankScreen from './src/screens/TankScreen';
import RecapScreen from './src/screens/RecapScreen';
import ExerciseScreen from './src/screens/ExerciseScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';

const Tab = createBottomTabNavigator();
const CoachStack = createNativeStackNavigator();
const Root = createNativeStackNavigator();

function CoachNav() {
  return (
    <CoachStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <CoachStack.Screen name="Home" component={HomeScreen} />
      <CoachStack.Screen name="Ask" component={AskScreen} />
    </CoachStack.Navigator>
  );
}

function Tabs() {
  const insets = useSafeAreaInsets();
  const icon = (name) => ({ color }) => <Icon name={name} size={26} color={color} />;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 62 + insets.bottom, paddingTop: 8 },
      }}
    >
      <Tab.Screen name="Coach" component={CoachNav} options={{ tabBarIcon: icon('chat') }} />
      <Tab.Screen name="Tank" component={TankScreen} options={{ tabBarIcon: icon('tank') }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ tabBarIcon: icon('person') }} />
    </Tab.Navigator>
  );
}

const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg } };

function AppNavigation() {
  const { onboardingComplete } = useTank();
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="dark" />
      <Root.Navigator initialRouteName={onboardingComplete ? 'Tabs' : 'Onboarding'} screenOptions={{ headerShown: false }}>
        <Root.Screen name="Onboarding" component={OnboardingScreen} />
        <Root.Screen name="Tabs" component={Tabs} />
        <Root.Screen name="Privacy" component={PrivacyScreen} />
        <Root.Screen name="Session" component={SessionScreen} options={{ animation: 'slide_from_bottom' }} />
        <Root.Screen name="Recap" component={RecapScreen} />
        <Root.Screen name="Exercise" component={ExerciseScreen} options={{ animation: 'slide_from_bottom' }} />
      </Root.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [loaded] = useFonts({ DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold, DMSans_800ExtraBold });
  if (!loaded) {
    return (<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}><ActivityIndicator color={colors.primary} /></View>);
  }
  return (
    <SafeAreaProvider>
      <TankProvider><AppNavigation /></TankProvider>
    </SafeAreaProvider>
  );
}
