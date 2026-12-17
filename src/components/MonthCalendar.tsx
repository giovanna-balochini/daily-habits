import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { HabitCompletion } from '../types/habit';
import { WEEKDAY_INITIALS } from '../utils/constants';
import { formatMonthLabel, getMonthMatrix, getTodayKey, parseDateKey } from '../utils/dateUtils';
import { isCompletedOnDate } from '../utils/habitStats';
import { colors, fontSize, fontWeight, radius, spacing } from '../utils/theme';

interface MonthCalendarProps {
  completions: HabitCompletion[];
  habitId: string;
  color: string;
  reference?: Date;
}

export default function MonthCalendar({
  completions,
  habitId,
  color,
  reference = new Date(),
}: MonthCalendarProps) {
  const todayKey = getTodayKey();
  const weeks = getMonthMatrix(reference);

  return (
    <View style={styles.container}>
      <Text style={styles.monthLabel}>{formatMonthLabel(reference)}</Text>

      <View style={styles.weekdayRow}>
        {WEEKDAY_INITIALS.map((initial, index) => (
          <View key={`${initial}-${index}`} style={styles.cellWrap}>
            <Text style={styles.weekdayLabel}>{initial}</Text>
          </View>
        ))}
      </View>

      {weeks.map((week, weekIndex) => (
        <View key={`week-${weekIndex}`} style={styles.weekRow}>
          {week.map((dateKey, dayIndex) => {
            if (!dateKey) {
              return <View key={`empty-${dayIndex}`} style={styles.cellWrap} />;
            }

            const isCompleted = isCompletedOnDate(completions, habitId, dateKey);
            const isToday = dateKey === todayKey;
            const isFuture = dateKey > todayKey;

            return (
              <View key={dateKey} style={styles.cellWrap}>
                <View
                  style={[
                    styles.cell,
                    isCompleted && { backgroundColor: color, borderColor: color },
                    isToday && !isCompleted && styles.cellToday,
                  ]}
                >
                  {isCompleted ? (
                    <Ionicons
                      name="checkmark"
                      size={13}
                      color={colors.textInverse}
                    />
                  ) : (
                    <Text
                      style={[styles.cellText, isFuture && styles.cellTextFuture]}
                    >
                      {parseDateKey(dateKey).getDate()}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  monthLabel: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekRow: {
    flexDirection: 'row',
  },
  cellWrap: {
    width: '14.2857%',
    padding: 2,
  },
  weekdayLabel: {
    fontSize: fontSize.caption - 1,
    fontWeight: fontWeight.medium,
    color: colors.textMuted,
    textAlign: 'center',
  },
  cell: {
    aspectRatio: 1,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellToday: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  cellText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  cellTextFuture: {
    color: colors.borderStrong,
  },
});
