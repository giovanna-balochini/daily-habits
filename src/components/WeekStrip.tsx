import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WEEKDAY_INITIALS } from '../utils/constants';
import { getTodayKey, parseDateKey } from '../utils/dateUtils';
import { colors, fontSize, fontWeight, radius, spacing } from '../utils/theme';

interface WeekStripProps {
  dateKeys: string[];
  flags: boolean[];
  color: string;
}

export default function WeekStrip({ dateKeys, flags, color }: WeekStripProps) {
  const todayKey = getTodayKey();

  return (
    <View style={styles.row}>
      {dateKeys.map((dateKey, index) => {
        const isCompleted = flags[index];
        const isToday = dateKey === todayKey;

        return (
          <View key={dateKey} style={styles.item}>
            <View
              style={[
                styles.dot,
                isCompleted && { backgroundColor: color, borderColor: color },
                isToday && !isCompleted && styles.dotToday,
              ]}
            />
            <Text style={[styles.label, isToday && styles.labelToday]}>
              {WEEKDAY_INITIALS[parseDateKey(dateKey).getDay()]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  dotToday: {
    borderColor: colors.primary,
  },
  label: {
    fontSize: fontSize.caption - 2,
    fontWeight: fontWeight.medium,
    color: colors.textMuted,
  },
  labelToday: {
    color: colors.textSecondary,
    fontWeight: fontWeight.semibold,
  },
});
