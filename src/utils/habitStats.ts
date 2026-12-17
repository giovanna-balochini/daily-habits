import type {
  Habit,
  HabitCompletion,
  HabitFrequency,
  HabitWithStats,
} from '../types/habit';
import { WEEKDAY_LABELS } from './constants';
import {
  getDayBefore,
  getRecentDateKeys,
  getTodayKey,
  parseDateKey,
} from './dateUtils';

/**
 * Descrição em texto de uma frequência (ex.: "Seg · Qua · Sex",
 * "Todo dia 15 de cada mês"), usada no detalhe e na lista de programados.
 */
export function describeFrequency(frequency: HabitFrequency): string {
  if (frequency.type === 'daily') {
    return 'Todos os dias';
  }

  if (frequency.type === 'weekly') {
    return 'Toda segunda-feira';
  }

  if (frequency.type === 'monthly') {
    const days = [...(frequency.daysOfMonth ?? [])].sort((a, b) => a - b);

    if (days.length === 0) {
      return 'Uma vez por mês';
    }

    if (days.length === 1) {
      return `Todo dia ${days[0]} de cada mês`;
    }

    const last = days[days.length - 1];
    const head = days.slice(0, -1).join(', ');
    return `Todo dia ${head} e ${last} de cada mês`;
  }

  const days = frequency.specificDays ?? [];

  if (days.length === 0 || days.length === 7) {
    return 'Todos os dias';
  }

  return days.map((day) => WEEKDAY_LABELS[day]).join(' · ');
}

export function isHabitScheduledForDate(habit: Habit, dateKey: string): boolean {
  const weekday = parseDateKey(dateKey).getDay();

  switch (habit.frequency.type) {
    case 'daily':
      return true;
    case 'weekly':
      return weekday === 1;
    case 'specific_days':
      return (habit.frequency.specificDays ?? []).includes(weekday as never);
    case 'monthly':
      return (habit.frequency.daysOfMonth ?? []).includes(
        parseDateKey(dateKey).getDate()
      );
    default:
      return false;
  }
}

export function isCompletedOnDate(
  completions: HabitCompletion[],
  habitId: string,
  dateKey: string
): boolean {
  return completions.some((c) => c.habitId === habitId && c.date === dateKey);
}

/**
 * Conta dias consecutivos concluídos terminando em todayKey.
 * Se o dia de hoje ainda não foi concluído, a sequência parte de ontem,
 * de modo que ela permaneça viva até o fim do dia.
 */
export function calculateCurrentStreak(
  completions: HabitCompletion[],
  habitId: string,
  todayKey: string = getTodayKey()
): number {
  const completedToday = isCompletedOnDate(completions, habitId, todayKey);
  let currentDateKey = completedToday ? todayKey : getDayBefore(todayKey);
  let streak = 0;

  while (isCompletedOnDate(completions, habitId, currentDateKey)) {
    streak++;
    currentDateKey = getDayBefore(currentDateKey);
  }

  return streak;
}

export function countTotalCompletions(
  completions: HabitCompletion[],
  habitId: string
): number {
  return completions.filter((c) => c.habitId === habitId).length;
}

/**
 * Bandeiras de conclusão dos últimos N dias, do mais antigo para o mais recente.
 */
export function getRecentCompletionFlags(
  completions: HabitCompletion[],
  habitId: string,
  days: number,
  todayKey: string = getTodayKey()
): boolean[] {
  return getRecentDateKeys(days, todayKey).map((key) =>
    isCompletedOnDate(completions, habitId, key)
  );
}

/**
 * Bandeiras de conclusão na mesma ordem de uma lista explícita de datas.
 */
export function getCompletionFlagsForKeys(
  completions: HabitCompletion[],
  habitId: string,
  dateKeys: string[]
): boolean[] {
  return dateKeys.map((key) => isCompletedOnDate(completions, habitId, key));
}

export function countCompletionsPerDay(
  completions: HabitCompletion[],
  days: number,
  todayKey: string = getTodayKey()
): { dateKey: string; count: number }[] {
  return getRecentDateKeys(days, todayKey).map((dateKey) => ({
    dateKey,
    count: completions.filter((c) => c.date === dateKey).length,
  }));
}

/**
 * Proporção de dias agendados que foram concluídos na janela de N dias.
 * Retorna um número entre 0 e 1.
 */
export function calculateCompletionRate(
  habit: Habit,
  completions: HabitCompletion[],
  days: number,
  todayKey: string = getTodayKey()
): number {
  const scheduledKeys = getRecentDateKeys(days, todayKey).filter((key) =>
    isHabitScheduledForDate(habit, key)
  );

  if (scheduledKeys.length === 0) {
    return 0;
  }

  const completed = scheduledKeys.filter((key) =>
    isCompletedOnDate(completions, habit.id, key)
  ).length;

  return completed / scheduledKeys.length;
}

export function enrichHabitWithStats(
  habit: Habit,
  completions: HabitCompletion[],
  todayKey: string = getTodayKey()
): HabitWithStats {
  const isCompletedToday = isCompletedOnDate(completions, habit.id, todayKey);
  const currentStreak = calculateCurrentStreak(
    completions,
    habit.id,
    todayKey
  );
  const totalCompletions = countTotalCompletions(completions, habit.id);

  return {
    ...habit,
    isCompletedToday,
    currentStreak,
    totalCompletions,
  };
}

export function getHabitsForDate(
  habits: Habit[],
  completions: HabitCompletion[],
  dateKey: string
): HabitWithStats[] {
  return habits
    .filter((h) => isHabitScheduledForDate(h, dateKey))
    .map((h) => enrichHabitWithStats(h, completions, dateKey));
}
