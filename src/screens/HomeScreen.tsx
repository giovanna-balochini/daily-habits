import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { useHabits } from '../context/HabitContext';
import EmptyState from '../components/EmptyState';
import FadeIn from '../components/FadeIn';
import HabitCard from '../components/HabitCard';
import { formatLongDate } from '../utils/dateUtils';
import {
  colors,
  fontSize,
  fontWeight,
  motion,
  radius,
  spacing,
} from '../utils/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { todayHabits, allHabitsWithStats, toggleCompletion } = useHabits();

  const hasAnyHabits = allHabitsWithStats.length > 0;
  const total = todayHabits.length;
  const completed = todayHabits.filter((habit) => habit.isCompletedToday).length;
  const hasHabits = total > 0;
  const ratio = hasHabits ? completed / total : 0;
  const percentage = Math.round(ratio * 100);
  const isAllDone = hasHabits && completed === total;

  const barProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(barProgress, {
      toValue: ratio,
      duration: motion.slow,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [barProgress, ratio]);

  const rawToday = formatLongDate();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={todayHabits}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <FadeIn delay={Math.min(index, 6) * 45} style={styles.cardWrapper}>
            <HabitCard
              habit={item}
              onToggle={toggleCompletion}
              onPress={(habitId) =>
                navigation.navigate('HabitDetail', { habitId })
              }
            />
          </FadeIn>
        )}
        ListHeaderComponent={
          hasHabits ? (
            <FadeIn style={styles.summaryCard}>
              <Text style={styles.dateLabel}>
                {rawToday.charAt(0).toUpperCase() + rawToday.slice(1)}
              </Text>

              <View style={styles.summaryValues}>
                <Text style={styles.summaryCompleted}>{completed}</Text>
                <Text style={styles.summaryTotal}>/{total}</Text>
              </View>

              <Text style={styles.summaryCaption}>
                {isAllDone
                  ? 'Rotina completa por hoje'
                  : 'hábitos concluídos hoje'}
              </Text>

              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: barProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>

              <Text style={styles.summaryHint}>{percentage}% da rotina</Text>
            </FadeIn>
          ) : null
        }
        ListEmptyComponent={
          hasAnyHabits ? (
            <EmptyState
              icon="calendar-outline"
              title="Nenhum hábito para hoje"
              description="Seus outros hábitos estão programados para dias específicos. Confira a aba Programados."
            />
          ) : (
            <EmptyState
              icon="leaf-outline"
              title="Nenhum hábito para hoje"
              description="Crie seu primeiro hábito e comece a acompanhar sua rotina dia após dia."
              actionLabel="Criar hábito"
              onAction={() => navigation.navigate('NewHabit')}
            />
          )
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
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  dateLabel: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.md,
  },
  summaryValues: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  summaryCompleted: {
    fontSize: fontSize.hero,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    letterSpacing: -1,
    lineHeight: fontSize.hero + 4,
  },
  summaryTotal: {
    fontSize: fontSize.heading,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    letterSpacing: -0.5,
  },
  summaryCaption: {
    fontSize: fontSize.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  summaryHint: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.medium,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
});
