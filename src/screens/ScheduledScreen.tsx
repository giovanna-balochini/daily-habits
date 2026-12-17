import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { useHabits } from '../context/HabitContext';
import EmptyState from '../components/EmptyState';
import FadeIn from '../components/FadeIn';
import HabitCard from '../components/HabitCard';
import { isHabitScheduledForDate } from '../utils/habitStats';
import { getTodayKey } from '../utils/dateUtils';
import { colors, fontSize, spacing } from '../utils/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ScheduledScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { allHabitsWithStats, toggleCompletion } = useHabits();

  const todayKey = getTodayKey();
  const scheduledHabits = allHabitsWithStats.filter(
    (habit) => !isHabitScheduledForDate(habit, todayKey)
  );
  const hasHabits = scheduledHabits.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={scheduledHabits}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <FadeIn delay={Math.min(index, 6) * 45} style={styles.cardWrapper}>
            <HabitCard
              habit={item}
              scheduledToday={false}
              onToggle={toggleCompletion}
              onPress={(habitId) =>
                navigation.navigate('HabitDetail', { habitId })
              }
            />
          </FadeIn>
        )}
        ListHeaderComponent={
          hasHabits ? (
            <Text style={styles.intro}>
              Hábitos programados para outros dias. Eles saem da aba Hoje nos
              dias em que não são para hoje e ficam guardados aqui.
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="Nada programado para outros dias"
            description="Quando você criar um hábito em dias específicos do mês ou da semana, ele aparece aqui nos dias em que não é de hoje."
          />
        }
        contentContainerStyle={[
          styles.listContent,
          !hasHabits && styles.listContentEmpty,
        ]}
        ListFooterComponent={<View style={{ height: spacing.xxxl }} />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  cardWrapper: {
    marginBottom: spacing.md,
  },
  intro: {
    fontSize: fontSize.body,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: spacing.xl,
  },
});
