import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { HabitWithStats } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import { getCurrentWeekKeys } from '../utils/dateUtils';
import {
  describeFrequency,
  getCompletionFlagsForKeys,
} from '../utils/habitStats';
import HabitIcon from './HabitIcon';
import ScalePressable from './ScalePressable';
import WeekStrip from './WeekStrip';
import {
  colors,
  fontSize,
  fontWeight,
  radius,
  shadows,
  spacing,
} from '../utils/theme';

interface HabitCardProps {
  habit: HabitWithStats;
  onToggle: (habitId: string) => void;
  onPress: (habitId: string) => void;
  scheduledToday?: boolean;
}

export default function HabitCard({
  habit,
  onToggle,
  onPress,
  scheduledToday = true,
}: HabitCardProps) {
  const { completions } = useHabits();
  const isDone = scheduledToday && habit.isCompletedToday;

  const dateKeys = useMemo(() => getCurrentWeekKeys(), []);
  const flags = useMemo(
    () => getCompletionFlagsForKeys(completions, habit.id, dateKeys),
    [completions, habit.id, dateKeys]
  );

  const checkScale = useRef(new Animated.Value(isDone ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: isDone ? 1 : 0,
      friction: 6,
      tension: 160,
      useNativeDriver: true,
    }).start();
  }, [checkScale, isDone]);

  return (
    <ScalePressable
      style={[
        styles.card,
        isDone && { borderColor: `${habit.color}40` },
      ]}
      onPress={() => onPress(habit.id)}
      accessibilityRole="button"
      accessibilityLabel={`${habit.name}, ${habit.currentStreak} dias de sequência`}
    >
      <View style={styles.topRow}>
        <HabitIcon icon={habit.icon} color={habit.color} muted={isDone} />

        <View style={styles.content}>
          <Text
            style={[styles.name, isDone && styles.nameCompleted]}
            numberOfLines={2}
          >
            {habit.name}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons
              name="flame"
              size={13}
              color={isDone ? colors.textMuted : colors.streak}
            />
            <Text style={styles.metaText}>
              {habit.currentStreak} {habit.currentStreak === 1 ? 'dia' : 'dias'}
            </Text>

            <View style={styles.metaDot} />

            <Ionicons
              name="checkmark-circle"
              size={13}
              color={colors.textMuted}
            />
            <Text style={styles.metaText}>{habit.totalCompletions}</Text>
          </View>

          {!scheduledToday && (
            <View style={styles.scheduleRow}>
              <Ionicons name="repeat-outline" size={12} color={colors.textMuted} />
              <Text style={styles.scheduleText} numberOfLines={1}>
                {describeFrequency(habit.frequency)}
              </Text>
            </View>
          )}
        </View>

        {scheduledToday ? (
          <ScalePressable
            style={[
              styles.check,
              isDone && {
                backgroundColor: habit.color,
                borderColor: habit.color,
              },
            ]}
            scaleTo={0.85}
            onPress={() => onToggle(habit.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDone }}
            accessibilityLabel={`Concluir ${habit.name} hoje`}
          >
            <Animated.View style={{ transform: [{ scale: checkScale }] }}>
              <Ionicons
                name="checkmark"
                size={16}
                color={colors.textInverse}
              />
            </Animated.View>
          </ScalePressable>
        ) : (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        )}
      </View>

      <View style={styles.divider} />

      <WeekStrip dateKeys={dateKeys} flags={flags} color={habit.color} />
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.subtle,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    fontSize: fontSize.title,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  nameCompleted: {
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginHorizontal: spacing.xs,
  },
  check: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 2,
  },
  scheduleText: {
    flexShrink: 1,
    fontSize: fontSize.caption - 1,
    fontWeight: fontWeight.medium,
    color: colors.textMuted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
});
