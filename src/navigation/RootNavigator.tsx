import React from 'react';
import { Text } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import MainTabs from './MainTabs';
import NewHabitScreen from '../screens/NewHabitScreen';
import HabitDetailScreen from '../screens/HabitDetailScreen';
import ScalePressable from '../components/ScalePressable';
import { RootStackParamList } from '../types/navigation';
import { colors, fontSize, fontWeight, spacing } from '../utils/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: {
          fontSize: fontSize.title,
          fontWeight: fontWeight.semibold,
        },
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="NewHabit"
        component={NewHabitScreen}
        options={({ route, navigation }) => ({
          title: route.params?.habitId ? 'Editar hábito' : 'Novo hábito',
          presentation: 'modal',
          headerLeft: () => (
            <ScalePressable
              scaleTo={0.94}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
            >
              <Text style={{ color: colors.textSecondary, fontSize: fontSize.bodyLg }}>
                Cancelar
              </Text>
            </ScalePressable>
          ),
        })}
      />

      <Stack.Screen
        name="HabitDetail"
        component={HabitDetailScreen}
        options={({ route, navigation }) => ({
          title: 'Detalhes',
          headerRight: () => (
            <ScalePressable
              scaleTo={0.9}
              onPress={() =>
                navigation.navigate('NewHabit', { habitId: route.params.habitId })
              }
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Editar hábito"
              style={{ marginRight: spacing.sm }}
            >
              <Ionicons name="pencil" size={19} color={colors.primary} />
            </ScalePressable>
          ),
        })}
      />
    </Stack.Navigator>
  );
}
