import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { useHabits } from '../context/HabitContext';
import EmptyState from '../components/EmptyState';
import FadeIn from '../components/FadeIn';
import HabitIcon from '../components/HabitIcon';
import MonthCalendar from '../components/MonthCalendar';
import ScalePressable from '../components/ScalePressable';
import StatCard from '../components/StatCard';
import WeekStrip from '../components/WeekStrip';
import { formatShortDate, getCurrentWeekKeys } from '../utils/dateUtils';
import {
  calculateCompletionRate,
  describeFrequency,
  getCompletionFlagsForKeys,
} from '../utils/habitStats';
import {
  colors,
  fontSize,
  fontWeight,
  radius,
  spacing,
} from '../utils/theme';

type HabitDetailRoute = RouteProp<RootStackParamList, 'HabitDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const RATE_WINDOW_DAYS = 30;

export default function HabitDetailScreen() {
  const route = useRoute<HabitDetailRoute>();
  const navigation = useNavigation<NavigationProp>();
  const { habitId } = route.params;
  const { completions, deleteHabit, getHabitById, toggleCompletion } =
    useHabits();

  const habit = getHabitById(habitId);

  if (!habit) {
    return (
      <View style={[styles.container, styles.centered]}>
        <EmptyState
          icon="alert-circle-outline"
          title="Hábito não encontrado"
          description="Este hábito pode ter sido removido. Volte para a lista e tente novamente."
        />
      </View>
    );
  }

  const completionRate = calculateCompletionRate(
    habit,
    completions,
    RATE_WINDOW_DAYS
  );
  const dateKeys = getCurrentWeekKeys();
  const flags = getCompletionFlagsForKeys(completions, habit.id, dateKeys);
  const streakLabel =
    habit.currentStreak === 1 ? 'dia seguido' : 'dias seguidos';

  function handleDelete() {
    Alert.alert(
      'Excluir hábito',
      `"${habit!.name}" e todo o histórico dele serão removidos definitivamente.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            deleteHabit(habit!.id);
            navigation.goBack();
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <FadeIn style={styles.hero}>
        <HabitIcon icon={habit.icon} color={habit.color} size={72} />

        <Text style={styles.heroName}>{habit.name}</Text>

        <View style={styles.frequencyChip}>
          <Ionicons
            name="repeat-outline"
            size={13}
            color={colors.textSecondary}
          />
          <Text style={styles.frequencyText}>
            {describeFrequency(habit.frequency)}
          </Text>
        </View>
      </FadeIn>

      <FadeIn delay={60} style={styles.statsColumn}>
        <View style={styles.statsRow}>
          <StatCard
            icon="flame"
            accentColor={colors.streak}
            value={String(habit.currentStreak)}
            label={streakLabel}
          />
          <StatCard
            icon="checkmark-circle"
            accentColor={colors.success}
            value={String(habit.totalCompletions)}
            label="Conclusões"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            icon="trending-up"
            accentColor={colors.primary}
            value={`${Math.round(completionRate * 100)}%`}
            label="Taxa em 30 dias"
          />
          <StatCard
            icon="today"
            accentColor={colors.textSecondary}
            value={habit.isCompletedToday ? 'Sim' : 'Não'}
            label="Concluído hoje"
          />
        </View>
      </FadeIn>

      <FadeIn delay={120}>
        <ScalePressable
          style={[
            styles.actionButton,
            {
              backgroundColor: habit.isCompletedToday
                ? colors.success
                : colors.primary,
            },
          ]}
          onPress={() => toggleCompletion(habit.id)}
          accessibilityRole="button"
        >
          <Ionicons
            name={
              habit.isCompletedToday ? 'checkmark-circle' : 'ellipse-outline'
            }
            size={20}
            color={colors.textInverse}
          />
          <Text style={styles.actionButtonText}>
            {habit.isCompletedToday
              ? 'Concluído hoje'
              : 'Marcar como feito hoje'}
          </Text>
        </ScalePressable>
      </FadeIn>

      <FadeIn delay={180} style={styles.section}>
        <Text style={styles.sectionTitle}>Esta semana</Text>
        <View style={styles.stripCard}>
          <WeekStrip dateKeys={dateKeys} flags={flags} color={habit.color} />
        </View>
      </FadeIn>

      <FadeIn delay={220} style={styles.section}>
        <Text style={styles.sectionTitle}>Histórico</Text>
        <MonthCalendar
          completions={completions}
          habitId={habit.id}
          color={habit.color}
        />
      </FadeIn>

      <FadeIn delay={260} style={styles.section}>
        <Text style={styles.sectionTitle}>Informações</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Frequência</Text>
            <Text style={styles.infoValue}>
              {describeFrequency(habit.frequency)}
            </Text>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Criado em</Text>
            <Text style={styles.infoValue}>
              {formatShortDate(habit.createdAt)}
            </Text>
          </View>
        </View>
      </FadeIn>

      <FadeIn delay={300} style={styles.section}>
        <ScalePressable
          style={styles.deleteButton}
          onPress={handleDelete}
          accessibilityRole="button"
        >
          <Ionicons name="trash-outline" size={17} color={colors.danger} />
          <Text style={styles.deleteText}>Excluir hábito</Text>
        </ScalePressable>
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.huge,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  heroName: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.8,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  frequencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  frequencyText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  statsColumn: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 54,
    borderRadius: radius.md,
    marginBottom: spacing.xxl,
  },
  actionButtonText: {
    fontSize: fontSize.bodyLg,
    fontWeight: fontWeight.semibold,
    color: colors.textInverse,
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
  stripCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
  },
  infoLabel: {
    fontSize: fontSize.body,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.medium,
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: spacing.lg,
  },
  infoDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  deleteText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.danger,
  },
});
