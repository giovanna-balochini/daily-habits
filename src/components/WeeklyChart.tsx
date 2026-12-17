import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { WEEKDAY_INITIALS } from '../utils/constants';
import { getTodayKey, parseDateKey } from '../utils/dateUtils';
import { colors, fontSize, fontWeight, motion, radius, spacing } from '../utils/theme';

const CHART_HEIGHT = 88;
const MIN_BAR_HEIGHT = 4;

interface WeeklyChartProps {
  data: { dateKey: string; count: number }[];
  color?: string;
}

export default function WeeklyChart({
  data,
  color = colors.primary,
}: WeeklyChartProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const todayKey = getTodayKey();
  const maxCount = Math.max(...data.map((item) => item.count), 1);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.slow,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={styles.container}>
      {data.map((item) => {
        const ratio = item.count / maxCount;
        const targetHeight = Math.max(ratio * CHART_HEIGHT, MIN_BAR_HEIGHT);
        const isToday = item.dateKey === todayKey;

        return (
          <View key={item.dateKey} style={styles.column}>
            <View style={styles.barArea}>
              <Text style={styles.count}>{item.count > 0 ? item.count : ''}</Text>
              <Animated.View
                style={[
                  styles.bar,
                  {
                    backgroundColor: isToday ? color : `${color}2E`,
                    height: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, targetHeight],
                    }),
                  },
                ]}
              />
            </View>
            <Text style={[styles.label, isToday && styles.labelToday]}>
              {WEEKDAY_INITIALS[parseDateKey(item.dateKey).getDay()]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  barArea: {
    height: CHART_HEIGHT + 16,
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.xs,
  },
  count: {
    fontSize: fontSize.caption - 1,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
  },
  bar: {
    width: 18,
    borderRadius: radius.sm,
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
