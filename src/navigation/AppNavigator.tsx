import React from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import type { RootStackParamList, AppTabParamList } from '../types';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';

// Screens
import AuthScreen       from '../screens/AuthScreen';
import VerifyScreen     from '../screens/VerifyScreen';
import SetupScreen      from '../screens/SetupScreen';
import TripSetupScreen  from '../screens/TripSetupScreen';
import RemindersScreen  from '../screens/RemindersScreen';
import HotelsScreen     from '../screens/HotelsScreen';
import { PlacesScreen }       from '../screens/AIScreens';
import { FoodScreen }       from '../screens/AIScreens';
import { PackingScreen }    from '../screens/AIScreens';
import { TravelInfoScreen } from '../screens/AIScreens';
import { WeatherScreen }    from '../screens/AIScreens';
import NotificationsScreen from '../screens/NotificationsScreen';

// Use different stack navigators for web vs native
const Stack = Platform.OS === 'web' 
  ? createStackNavigator<RootStackParamList>()
  : createNativeStackNavigator<RootStackParamList>();
const Tab   = createBottomTabNavigator<AppTabParamList>();

const tabIcon: Record<keyof AppTabParamList, string> = {
  TripSetup:     '🗺️',
  Reminders:     '🔔',
  Hotels:        '🏨',
  Places:        '📍',
  Food:          '🍽️',
  Packing:       '🧳',
  TravelInfo:    '🛂',
  Weather:       '🌤️',
  Notifications: '📨',
};

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.muted,
        tabBarStyle: {
          backgroundColor: Colors.warm,
          borderTopColor: Colors.border,
          paddingBottom: 4,
          height: 56,
        },
        tabBarLabelStyle: { fontSize: 10, marginBottom: 2 },
        tabBarIcon: () => (
          <Text style={{ fontSize: 18 }}>
            {tabIcon[route.name as keyof AppTabParamList]}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="TripSetup"     component={TripSetupScreen}     options={{ title: 'Setup' }} />
      <Tab.Screen name="Reminders"     component={RemindersScreen}      options={{ title: 'Reminders' }} />
      <Tab.Screen name="Hotels"        component={HotelsScreen}         options={{ title: 'Hotels' }} />
      <Tab.Screen name="Places"        component={PlacesScreen}         options={{ title: 'Places' }} />
      <Tab.Screen name="Food"          component={FoodScreen}           options={{ title: 'Food' }} />
      <Tab.Screen name="Packing"       component={PackingScreen}        options={{ title: 'Packing' }} />
      <Tab.Screen name="TravelInfo"    component={TravelInfoScreen}     options={{ title: 'Info' }} />
      <Tab.Screen name="Weather"       component={WeatherScreen}        options={{ title: 'Weather' }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen}  options={{ title: 'Alerts' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const user = useAppStore((s) => s.currentUser);

  // Web-specific screen options
  const screenOptions = Platform.OS === 'web' ? {
    headerShown: false,
    cardStyle: { backgroundColor: Colors.bg },
  } : {
    headerShown: false,
  };

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {!user ? (
        <>
          <Stack.Screen name="Auth"   component={AuthScreen} />
          <Stack.Screen name="Verify" component={VerifyScreen} />
          <Stack.Screen name="Setup"  component={SetupScreen} />
        </>
      ) : (
        <Stack.Screen name="App" component={AppTabs} />
      )}
    </Stack.Navigator>
  );
}