import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, MainTabsParamList } from '../types/navigation';
import HomeScreen from '../screens/HomeScreen';
import ScheduledScreen from '../screens/ScheduledScreen';
import StatsScreen from '../screens/StatsScreen';
import ScalePressable from '../components/ScalePressable';
import { colors, fontSize, fontWeight, radius, spacing } from '../utils/theme';

const Tab = createBottomTabNavigator<MainTabsParamList>();

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function HomeHeaderTitle() {
  return (
    <View style={styles.headerTitle}>
      <Image
        source={require('../../assets/logo.png')}
        style={styles.headerLogo}
        resizeMode="contain"
      />
      <Text style={styles.headerTitleText}>Meus Hábitos</Text>
    </View>
  );
}

function NewHabitButton() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <ScalePressable
      style={styles.headerButton}
      scaleTo={0.94}
      onPress={() => navigation.navigate('NewHabit')}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel="Criar novo hábito"
    >
      <Ionicons name="add" size={16} color={colors.textInverse} />
      <Text style={styles.headerButtonText}>Novo</Text>
    </ScalePressable>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Hoje',
          headerTitle: () => <HomeHeaderTitle />,
          headerTitleAlign: 'left',
          headerRight: () => <NewHabitButton />,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Scheduled"
        component={ScheduledScreen}
        options={{
          title: 'Programados',
          headerTitle: 'Programados',
          headerTitleAlign: 'left',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          title: 'Estatísticas',
          headerTitle: 'Estatísticas',
          headerTitleAlign: 'left',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'stats-chart' : 'stats-chart-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerLogo: {
    width: 32,
    height: 32,
  },
  headerTitleText: {
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    marginRight: spacing.lg,
  },
  headerButtonText: {
    color: colors.textInverse,
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
  },
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  tabBarLabel: {
    fontSize: fontSize.caption - 1,
    fontWeight: fontWeight.semibold,
  },
});
