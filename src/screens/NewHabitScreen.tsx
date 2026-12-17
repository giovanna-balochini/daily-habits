import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import type { HabitFrequency, Weekday } from '../types/habit';
import {
  HABIT_COLORS,
  HABIT_ICONS,
  WEEKDAY_LABELS,
  WEEKDAY_ORDER,
  getColorForIcon,
} from '../utils/constants';
import { useHabits } from '../context/HabitContext';
import HabitIcon from '../components/HabitIcon';
import ScalePressable from '../components/ScalePressable';
import {
  colors,
  fontSize,
  fontWeight,
  radius,
  shadows,
  spacing,
} from '../utils/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type NewHabitRoute = RouteProp<RootStackParamList, 'NewHabit'>;

const ALL_WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6];
const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const FREQUENCY_OPTIONS: { type: HabitFrequency['type']; label: string }[] = [
  { type: 'daily', label: 'Diário' },
  { type: 'weekly', label: 'Semanal' },
  { type: 'specific_days', label: 'Dias' },
  { type: 'monthly', label: 'Mensal' },
];

function formatMonthDays(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);

  if (sorted.length === 0) {
    return 'Escolha pelo menos um dia do mês.';
  }

  if (sorted.length === 1) {
    return `Repete todo dia ${sorted[0]} de cada mês.`;
  }

  const last = sorted[sorted.length - 1];
  const head = sorted.slice(0, -1).join(', ');
  return `Repete nos dias ${head} e ${last} de cada mês.`;
}

export default function NewHabitScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<NewHabitRoute>();
  const { addHabit, getHabitById, updateHabit } = useHabits();

  const editingId = route.params?.habitId;
  const editingHabit = editingId ? getHabitById(editingId) : null;
  const isEditing = editingHabit !== null;

  const [habitName, setHabitName] = useState(editingHabit?.name ?? '');
  const [habitIcon, setHabitIcon] = useState<string>(
    editingHabit?.icon ?? HABIT_ICONS[0]
  );
  const [habitColor, setHabitColor] = useState<string>(
    editingHabit?.color ?? getColorForIcon(HABIT_ICONS[0])
  );
  const [frequencyType, setFrequencyType] = useState<HabitFrequency['type']>(
    editingHabit?.frequency.type ?? 'daily'
  );
  const [specificDays, setSpecificDays] = useState<Weekday[]>(
    editingHabit?.frequency.specificDays ?? []
  );
  const [daysOfMonth, setDaysOfMonth] = useState<number[]>(
    editingHabit?.frequency.daysOfMonth ?? []
  );
  const [showNameError, setShowNameError] = useState(false);

  const trimmedName = habitName.trim();
  const isNameValid = trimmedName.length > 0;

  function handleSelectIcon(icon: string) {
    setHabitIcon(icon);
    setHabitColor(getColorForIcon(icon));
  }

  function handleSelectFrequency(type: HabitFrequency['type']) {
    setFrequencyType(type);

    if (type !== 'specific_days') {
      setSpecificDays([]);
    }
  }

  function toggleWeekday(day: Weekday) {
    setSpecificDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function toggleMonthDay(day: number) {
    setDaysOfMonth((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function handleSubmit() {
    if (!isNameValid) {
      setShowNameError(true);
      return;
    }

    let frequency: HabitFrequency;

    if (frequencyType === 'specific_days') {
      frequency = {
        type: 'specific_days',
        specificDays: specificDays.length > 0 ? specificDays : ALL_WEEKDAYS,
      };
    } else if (frequencyType === 'monthly') {
      frequency = {
        type: 'monthly',
        daysOfMonth:
          daysOfMonth.length > 0 ? [...daysOfMonth].sort((a, b) => a - b) : [1],
      };
    } else {
      frequency = { type: frequencyType };
    }

    if (editingId) {
      updateHabit({
        id: editingId,
        name: trimmedName,
        icon: habitIcon,
        color: habitColor,
        frequency,
      });
    } else {
      addHabit({
        name: trimmedName,
        icon: habitIcon,
        color: habitColor,
        frequency,
      });
    }

    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={64}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.preview}>
            <HabitIcon icon={habitIcon} color={habitColor} size={60} />
            <Text
              style={[
                styles.previewName,
                !isNameValid && styles.previewNameEmpty,
              ]}
              numberOfLines={1}
            >
              {isNameValid ? trimmedName : 'Seu novo hábito'}
            </Text>
          </View>

          <Text style={styles.sectionLabel}>Nome do hábito</Text>
          <TextInput
            style={[
              styles.input,
              showNameError && !isNameValid && styles.inputError,
            ]}
            placeholder="Ex.: Beber 2L de água"
            placeholderTextColor={colors.textMuted}
            value={habitName}
            onChangeText={(text) => {
              setHabitName(text);
              if (showNameError && text.trim().length > 0) {
                setShowNameError(false);
              }
            }}
            onBlur={() => setShowNameError(true)}
            autoFocus={!isEditing}
            returnKeyType="done"
          />
          {showNameError && !isNameValid && (
            <Text style={styles.errorText}>Informe o nome do hábito.</Text>
          )}

          <Text style={styles.sectionLabel}>Ícone</Text>
          <View style={styles.iconGrid}>
            {HABIT_ICONS.map((icon) => {
              const isSelected = habitIcon === icon;

              return (
                <ScalePressable
                  key={icon}
                  style={styles.gridItem}
                  scaleTo={0.9}
                  onPress={() => handleSelectIcon(icon)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View
                    style={[
                      styles.iconButton,
                      isSelected && {
                        backgroundColor: `${habitColor}14`,
                        borderColor: habitColor,
                      },
                    ]}
                  >
                    <Ionicons
                      name={icon}
                      size={22}
                      color={isSelected ? habitColor : colors.textMuted}
                    />
                  </View>
                </ScalePressable>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Cor</Text>
          <View style={styles.iconGrid}>
            {HABIT_COLORS.map((color) => {
              const isSelected = habitColor === color;

              return (
                <ScalePressable
                  key={color}
                  style={styles.gridItem}
                  scaleTo={0.9}
                  onPress={() => setHabitColor(color)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View
                    style={[styles.colorRing, isSelected && { borderColor: color }]}
                  >
                    <View
                      style={[styles.colorSwatch, { backgroundColor: color }]}
                    >
                      {isSelected && (
                        <Ionicons
                          name="checkmark"
                          size={16}
                          color={colors.textInverse}
                        />
                      )}
                    </View>
                  </View>
                </ScalePressable>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Frequência</Text>
          <View style={styles.segmented}>
            {FREQUENCY_OPTIONS.map((option) => {
              const isSelected = frequencyType === option.type;

              return (
                <ScalePressable
                  key={option.type}
                  style={[styles.segment, isSelected && styles.segmentActive]}
                  scaleTo={0.96}
                  onPress={() => handleSelectFrequency(option.type)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      isSelected && styles.segmentTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </ScalePressable>
              );
            })}
          </View>

          {frequencyType === 'specific_days' && (
            <View style={styles.weekdayRow}>
              {WEEKDAY_ORDER.map((day) => {
                const isSelected = specificDays.includes(day);

                return (
                  <ScalePressable
                    key={day}
                    style={[
                      styles.weekdayChip,
                      isSelected && {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      },
                    ]}
                    scaleTo={0.92}
                    onPress={() => toggleWeekday(day)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.weekdayText,
                        isSelected && styles.weekdayTextActive,
                      ]}
                    >
                      {WEEKDAY_LABELS[day]}
                    </Text>
                  </ScalePressable>
                );
              })}
            </View>
          )}

          {frequencyType === 'monthly' && (
            <View>
              <View style={styles.monthGrid}>
                {MONTH_DAYS.map((day) => {
                  const isSelected = daysOfMonth.includes(day);

                  return (
                    <View key={day} style={styles.monthItem}>
                      <ScalePressable
                        style={[
                          styles.monthCell,
                          isSelected && {
                            backgroundColor: colors.primary,
                            borderColor: colors.primary,
                          },
                        ]}
                        scaleTo={0.9}
                        onPress={() => toggleMonthDay(day)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                      >
                        <Text
                          style={[
                            styles.monthCellText,
                            isSelected && styles.monthCellTextActive,
                          ]}
                        >
                          {day}
                        </Text>
                      </ScalePressable>
                    </View>
                  );
                })}
              </View>

              <Text style={styles.frequencyHint}>
                {formatMonthDays(daysOfMonth)}
              </Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <ScalePressable
            style={[
              styles.saveButton,
              !isNameValid && styles.saveButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!isNameValid}
            scaleTo={0.98}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.saveButtonText,
                !isNameValid && styles.saveButtonTextDisabled,
              ]}
            >
              {isEditing ? 'Salvar alterações' : 'Criar hábito'}
            </Text>
          </ScalePressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  preview: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  previewName: {
    fontSize: fontSize.title,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  previewNameEmpty: {
    color: colors.textMuted,
  },
  sectionLabel: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.md,
  },
  input: {
    height: 52,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.bodyLg,
    color: colors.textPrimary,
    marginBottom: spacing.xxl,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    marginTop: -spacing.lg,
    marginBottom: spacing.xl,
    fontSize: fontSize.caption,
    fontWeight: fontWeight.medium,
    color: colors.danger,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
    marginBottom: spacing.xl,
  },
  gridItem: {
    width: '20%',
    padding: spacing.xs,
  },
  iconButton: {
    aspectRatio: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRing: {
    aspectRatio: 1,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatch: {
    width: '80%',
    height: '80%',
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: {
    flexDirection: 'row',
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.xs,
    marginBottom: spacing.lg,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.surface,
    ...shadows.subtle,
  },
  segmentText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.textPrimary,
    fontWeight: fontWeight.semibold,
  },
  weekdayRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  weekdayChip: {
    flex: 1,
    height: 42,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    fontSize: fontSize.caption - 1,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },
  weekdayTextActive: {
    color: colors.textInverse,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
    marginBottom: spacing.sm,
  },
  monthItem: {
    width: '14.28%',
    padding: spacing.xs,
  },
  monthCell: {
    aspectRatio: 1,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCellText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },
  monthCellTextActive: {
    color: colors.textInverse,
  },
  frequencyHint: {
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  saveButton: {
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: colors.surfaceMuted,
  },
  saveButtonText: {
    fontSize: fontSize.bodyLg,
    fontWeight: fontWeight.semibold,
    color: colors.textInverse,
  },
  saveButtonTextDisabled: {
    color: colors.textMuted,
  },
});
