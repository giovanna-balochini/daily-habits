import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import type { HabitWithStats } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import EmptyState from '../components/EmptyState';
import FadeIn from '../components/FadeIn';
import HabitIcon from '../components/HabitIcon';
import ScalePressable from '../components/ScalePressable';
import StatCard from '../components/StatCard';
import WeeklyChart from '../components/WeeklyChart';
import { calculateCompletionRate, countCompletionsPerDay } from '../utils/habitStats';
import { colors, fontSize, fontWeight, radius, spacing } from '../utils/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const WEEK_DAYS = 7;
const RATE_WINDOW_DAYS = 30;

interface RankingRowProps {
  habit: HabitWithStats;
  rank: number;
  maxStreak: number;
  onPress: (habitId: string) => void;
}

function RankingRow({ habit, rank, maxStreak, onPress }: RankingRowProps) {
  const ratio = maxStreak > 0 ? habit.currentStreak / maxStreak : 0;

  return (
    <ScalePressable
      style={styles.rankRow}
      scaleTo={0.98}
      onPress={() => onPress(habit.id)}
      accessibilityRole="button"
      accessibilityLabel={`${rank}º lugar, ${habit.name}, ${habit.currentStreak} dias`}
    >
      <Text style={styles.rankNumber}>{rank}</Text>

      <HabitIcon
        icon={habit.icon}
        color={habit.color}
        size={40}
        muted={habit.isCompletedToday}
      />

      <View style={styles.rankContent}>
        <Text style={styles.rankName} numberOfLines={1}>
          {habit.name}
        </Text>

        <View style={styles.rankTrack}>
          <View
            style={[
              styles.rankFill,
              {
                width: `${Math.round(ratio * 100)}%`,
                backgroundColor: habit.color,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.rankStreak}>
        <Ionicons name="flame" size={13} color={colors.streak} />
        <Text style={styles.rankStreakText}>{habit.currentStreak}</Text>
      </View>
    </ScalePressable>
  );
}

export default function StatsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { habits, completions, todayHabits, allHabitsWithStats } = useHabits();

  const completedToday = todayHabits.filter(
    (habit) => habit.isCompletedToday
  ).length;

  const bestStreak = allHabitsWithStats.reduce(
    (max, habit) => Math.max(max, habit.currentStreak),
    0
  );

  const weeklyData = countCompletionsPerDay(completions, WEEK_DAYS);
  const weeklyTotal = weeklyData.reduce((sum, day) => sum + day.count, 0);

  const averageRate =
    allHabitsWithStats.length > 0
      ? allHabitsWithStats.reduce(
          (sum, habit) =>
            sum + calculateCompletionRate(habit, completions, RATE_WINDOW_DAYS),
          0
        ) / allHabitsWithStats.length
      : 0;

  const rankedHabits = [...allHabitsWithStats].sort(
    (a, b) =>
      b.currentStreak - a.currentStreak ||
      b.totalCompletions - a.totalCompletions
  );

  const hasHabits = rankedHabits.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={rankedHabits}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <RankingRow
            habit={item}
            rank={index + 1}
            maxStreak={bestStreak}
            onPress={(habitId) =>
              navigation.navigate('HabitDetail', { habitId })
            }
          />
        )}
        ListHeaderComponent={
          <View>
            <FadeIn style={styles.statsGrid}>
              <View style={styles.statsRow}>
                <StatCard
                  icon="layers"
                  accentColor={colors.primary}
                  value={String(habits.length)}
                  label="Hábitos ativos"
                />
                <StatCard
                  icon="today"
                  accentColor={colors.success}
                  value={`${completedToday}/${todayHabits.length}`}
                  label="Concluídos hoje"
                />
              </View>

              <View style={styles.statsRow}>
                <StatCard
                  icon="flame"
                  accentColor={colors.streak}
                  value={String(bestStreak)}
                  label="Melhor sequência"
                />
                <StatCard
                  icon="checkmark-circle"
                  accentColor={colors.textSecondary}
                  value={String(completions.length)}
                  label="Conclusões totais"
                />
              </View>
            </FadeIn>

            {hasHabits && (
              <>
                <FadeIn delay={80} style={styles.section}>
                  <Text style={styles.sectionTitle}>Últimos 7 dias</Text>

                  <View style={styles.chartCard}>
                    <Text style={styles.chartHighlight}>
                      {weeklyTotal}
                      <Text style={styles.chartHighlightUnit}>
                        {weeklyTotal === 1 ? ' conclusão' : ' conclusões'}
                      </Text>
                    </Text>
                    <Text style={styles.chartCaption}>
                      na última semana
                    </Text>

                    <View style={styles.chartWrapper}>
                      <WeeklyChart data={weeklyData} />
                    </View>
                  </View>
                </FadeIn>

                <FadeIn delay={140} style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Taxa de conclusão em 30 dias
                  </Text>

                  <View style={styles.rateCard}>
                    <Text style={styles.rateValue}>
                      {Math.round(averageRate * 100)}%
                    </Text>
                    <View style={styles.rateTrack}>
                      <View
                        style={[
                          styles.rateFill,
                          { width: `${Math.round(averageRate * 100)}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.rateCaption}>
                      média dos seus hábitos no período
                    </Text>
                  </View>
                </FadeIn>

                <Text style={styles.sectionTitle}>Por sequência</Text>
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="stats-chart-outline"
            title="Sem dados ainda"
            description="Quando você começar a concluir hábitos, suas estatísticas aparecerão aqui."
            actionLabel="Criar hábito"
            onAction={() => navigation.navigate('NewHabit')}
          />
        }
        contentContainerStyle={styles.listContent}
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
  statsGrid: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  sectionTitle: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.md,
  },
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  chartHighlight: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.8,
  },
  chartHighlightUnit: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
    letterSpacing: 0,
  },
  chartCaption: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  chartWrapper: {
    marginTop: spacing.sm,
  },
  rateCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  rateValue: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.8,
    marginBottom: spacing.md,
  },
  rateTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  rateFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  rateCaption: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rankNumber: {
    width: 18,
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.textMuted,
    textAlign: 'center',
  },
  rankContent: {
    flex: 1,
    gap: spacing.sm,
  },
  rankName: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
  rankTrack: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  rankFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  rankStreak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rankStreakText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
  },
});
