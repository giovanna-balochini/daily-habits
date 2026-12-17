import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveIconName } from '../utils/constants';
import { colors } from '../utils/theme';

interface HabitIconProps {
  icon: string;
  color: string;
  size?: number;
  muted?: boolean;
}

export default function HabitIcon({
  icon,
  color,
  size = 48,
  muted = false,
}: HabitIconProps) {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.34,
          backgroundColor: muted ? colors.surfaceMuted : `${color}14`,
          borderColor: muted ? colors.border : `${color}26`,
        },
      ]}
    >
      <Ionicons
        name={resolveIconName(icon)}
        size={size * 0.46}
        color={muted ? colors.textMuted : color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
