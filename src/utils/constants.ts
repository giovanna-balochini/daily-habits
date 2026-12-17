import { Ionicons } from '@expo/vector-icons';

export type IconName = keyof typeof Ionicons.glyphMap;

export const HABIT_COLORS = [
  '#4F46E5', // indigo
  '#7C3AED', // violeta
  '#DB2777', // rosa
  '#E11D48', // vermelho-rosa
  '#EA580C', //laranja 
  '#efe645', // amarelo
  '#059669', // verde
  '#0D9488', // teal
  '#0284C7', // azul
  '#475569', // cinza
] as const;

export const HABIT_ICONS: IconName[] = [
  'water',
  'barbell',
  'book',
  'walk',
  'moon',
  'leaf',
  'restaurant',
  'bicycle',
  'fitness',
  'cut',
  'musical-notes',
  'pencil',
  'medkit',
  'cafe',
  'bed',
  'alarm',
  'happy',
  'sunny',
  'flower',
  'sparkles',
];

export const ICON_COLOR_MAP: Record<string, string> = {
  water: '#0284C7',
  barbell: '#E11D48',
  book: '#4F46E5',
  walk: '#EA580C',
  moon: '#7C3AED',
  leaf: '#059669',
  restaurant: '#D97706',
  bicycle: '#0D9488',
  fitness: '#E11D48',
  cut: '#DB2777',
  'musical-notes': '#7C3AED',
  pencil: '#4F46E5',
  medkit: '#E11D48',
  cafe: '#D97706',
  bed: '#7C3AED',
  alarm: '#EA580C',
  happy: '#D97706',
  sunny: '#EA580C',
  flower: '#059669',
  sparkles: '#7C3AED',
};

/**
 * Emoji gravados por versões anteriores do app.
 * Mantidos para que hábitos já salvos continuem exibindo um ícone.
 */
const LEGACY_ICON_ALIASES: Record<string, IconName> = {
  '⭐': 'star',
  '💪': 'barbell',
  '📚': 'book',
  '🏃': 'walk',
  '💧': 'water',
  '🧘': 'body',
  '✍️': 'pencil',
  '🎯': 'locate',
  '💤': 'moon',
  '🥗': 'leaf',
  '🚰': 'water',
  '📝': 'document-text',
  '🎨': 'color-palette',
  '🎵': 'musical-notes',
  '💊': 'medkit',
  '🌱': 'leaf',
  '🧹': 'home',
  '☕': 'cafe',
  '🚶': 'walk',
  '🍎': 'nutrition',
};

const FALLBACK_ICON: IconName = 'ellipse';

export function resolveIconName(icon: string): IconName {
  if (icon in Ionicons.glyphMap) {
    return icon as IconName;
  }

  return LEGACY_ICON_ALIASES[icon] ?? FALLBACK_ICON;
}

export function getColorForIcon(icon: string): string {
  return ICON_COLOR_MAP[icon] ?? HABIT_COLORS[0];
}

export const WEEKDAY_LABELS: Record<number, string> = {
  0: 'Dom',
  1: 'Seg',
  2: 'Ter',
  3: 'Qua',
  4: 'Qui',
  5: 'Sex',
  6: 'Sáb',
};

export const WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export const WEEKDAY_ORDER = [0, 1, 2, 3, 4, 5, 6] as const;

export const STORAGE_KEYS = {
  HABITS: '@daily_habits:habits',
  COMPLETIONS: '@daily_habits:completions',
} as const;
