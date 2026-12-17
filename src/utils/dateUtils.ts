export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Converte uma chave 'YYYY-MM-DD' em Date no horário local.
 * Sem o sufixo T00:00:00 o JavaScript interpreta a string como UTC,
 * o que desloca o dia em fusos negativos como o do Brasil.
 */
export function parseDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00`);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getDayBefore(dateStr: string): string {
  const date = parseDateKey(dateStr);
  date.setDate(date.getDate() - 1);
  return formatDateKey(date);
}

export function getRecentDateKeys(
  days: number,
  fromKey: string = getTodayKey()
): string[] {
  const keys: string[] = [];
  let currentKey = fromKey;

  for (let i = 0; i < days; i++) {
    keys.unshift(currentKey);
    currentKey = getDayBefore(currentKey);
  }

  return keys;
}

/**
 * As 7 chaves da semana corrente (domingo → sábado) que contém a data de referência.
 * Domínio fixo: o índice 0 é sempre domingo, o 6 é sempre sábado.
 */
export function getCurrentWeekKeys(
  referenceKey: string = getTodayKey()
): string[] {
  const reference = parseDateKey(referenceKey);
  const weekdayOffset = reference.getDay();

  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(reference);
    date.setDate(reference.getDate() - weekdayOffset + i);
    keys.push(formatDateKey(date));
  }

  return keys;
}

/**
 * Matriz de semanas do mês que contém a data de referência.
 * Cada célula é uma chave 'YYYY-MM-DD' ou null (espaço de alinhamento).
 */
export function getMonthMatrix(reference: Date = new Date()): (string | null)[][] {
  const year = reference.getFullYear();
  const month = reference.getMonth();

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (string | null)[] = Array.from({ length: firstWeekday }, () => null);

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(formatDateKey(new Date(year, month, day)));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return weeks;
}

export function formatMonthLabel(reference: Date = new Date()): string {
  const label = reference.toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatLongDate(reference: Date = new Date()): string {
  return reference.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR');
}
