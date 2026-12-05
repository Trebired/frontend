import type { ContributionTranslator, contribution_day, contribution_summary } from "./types.js";

type HeatmapCell = {
  column: number;
  count: number;
  date: string;
  label: string;
  level: number;
  monthLeft: boolean;
  monthTop: boolean;
  row: number;
};

type HeatmapLabel = { column: number; label: string; row: number; span: number };

type HeatmapSlot = { column: number; row: number };

type HeatmapModel = {
  cells: HeatmapCell[];
  columnCount: number;
  hasContributionData: boolean;
  hasInvalidContributionPayload: boolean;
  months: HeatmapLabel[];
  placeholders: HeatmapSlot[];
  weekdays: HeatmapLabel[];
};

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 365;
const MIN_MONTH_GAP = 3;
const LEVEL_THRESHOLDS = [0.25, 0.5, 0.75];
const MONDAY = Date.UTC(2024, 0, 1);

function parseDay(input: unknown): number {
  const match = String(input ?? "").trim().replace(/\//gu, "-").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/u);
  if (!match) return Number.NaN;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function dayKey(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

function weekdayIndex(time: number): number {
  return (new Date(time).getUTCDay() + 6) % 7;
}

function countsByDay(days: contribution_day[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const day of Array.isArray(days) ? days : []) {
    const time = parseDay(day && day.date);
    const count = Math.max(0, Math.floor(Number(day && day.count) || 0));
    if (!Number.isNaN(time) && count > 0) counts.set(dayKey(time), (counts.get(dayKey(time)) ?? 0) + count);
  }
  return counts;
}

function dayWindow(data: contribution_summary): { end: number; start: number } {
  const today = new Date();
  const parsedEnd = parseDay(data && data.end_date);
  const end = Number.isNaN(parsedEnd) ? Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) : parsedEnd;
  const parsedStart = parseDay(data && data.start_date);
  const start = Number.isNaN(parsedStart) || parsedStart > end ? end - (WINDOW_DAYS - 1) * DAY_MS : parsedStart;
  return { end, start };
}

function levelFor(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  const ratio = count / max;
  return 1 + LEVEL_THRESHOLDS.filter((threshold) => ratio > threshold).length;
}

function contributionCountText(
  t: ContributionTranslator,
  count: number,
  singularKey: string,
  pluralKey: string,
  vars: Record<string, unknown> = {},
) {
  return t(count === 1 ? singularKey : pluralKey, { count: String(count), ...vars });
}

function formatter(lang: string | undefined, options: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat(lang || undefined, { ...options, timeZone: "UTC" });
  } catch {
    return new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" });
  }
}

function monthLabels(start: number, end: number, gridStart: number, lang?: string): HeatmapLabel[] {
  const name = formatter(lang, { month: "short" });
  const labels: HeatmapLabel[] = [];
  const lastColumn = Math.floor((end - gridStart) / DAY_MS / 7);
  for (let time = start; time <= end; time += DAY_MS) {
    const date = new Date(time);
    if (date.getUTCDate() !== 1 && time !== start) continue;
    const firstFullWeek = time !== start && weekdayIndex(time) > 0 ? 1 : 0;
    const column = Math.floor((time - gridStart) / DAY_MS / 7) + firstFullWeek;
    if (column > lastColumn) continue;
    const previous = labels[labels.length - 1];
    if (previous && column - previous.column < MIN_MONTH_GAP) {
      if (time === start || date.getUTCDate() !== 1) continue;
      labels.pop();
    }
    labels.push({ column, label: name.format(date), row: 0, span: 1 });
  }
  return labels;
}

function withSpans(labels: HeatmapLabel[], columnCount: number): HeatmapLabel[] {
  return labels.map((label, index) => ({ ...label, span: (labels[index + 1]?.column ?? columnCount) - label.column }));
}

function sameMonth(a: number, b: number): boolean {
  return new Date(a).getUTCMonth() === new Date(b).getUTCMonth();
}

function placeholderSlots(start: number, end: number, gridStart: number): HeatmapSlot[] {
  const slots: HeatmapSlot[] = [];
  for (let row = 0; row < weekdayIndex(start); row += 1) slots.push({ column: 0, row });
  const lastColumn = Math.floor((end - gridStart) / DAY_MS / 7);
  for (let row = weekdayIndex(end) + 1; row < 7; row += 1) slots.push({ column: lastColumn, row });
  return slots;
}

function weekdayLabels(lang?: string): HeatmapLabel[] {
  const name = formatter(lang, { weekday: "short" });
  return [0, 1, 2, 3, 4, 5, 6].map((row) => ({ column: 0, label: name.format(new Date(MONDAY + row * DAY_MS)), row, span: 1 }));
}

function buildContributionGraphModel(data: contribution_summary, t: ContributionTranslator, lang?: string): HeatmapModel {
  const counts = countsByDay(data && data.days);
  const { end, start } = dayWindow(data);
  const gridStart = start - weekdayIndex(start) * DAY_MS;
  const max = Math.max(0, ...counts.values());
  const dateName = formatter(lang, { dateStyle: "medium" });
  const cells: HeatmapCell[] = [];
  for (let time = start; time <= end; time += DAY_MS) {
    const key = dayKey(time);
    const count = counts.get(key) ?? 0;
    const date = dateName.format(new Date(time));
    cells.push({
        column: Math.floor((time - gridStart) / DAY_MS / 7),
        count,
        date: key,
        label: contributionCountText(t, count, "contributionCommitOnDate", "contributionCommitsOnDate", { date }),
        level: levelFor(count, max),
        monthLeft: time - 7 * DAY_MS >= start && !sameMonth(time, time - 7 * DAY_MS),
        monthTop: weekdayIndex(time) > 0 && time - DAY_MS >= start && !sameMonth(time, time - DAY_MS),
        row: weekdayIndex(time),
    });
  }
  const hasDays = Array.isArray(data && data.days) && data.days.length > 0;
  const columnCount = cells.length ? cells[cells.length - 1]!.column + 1 : 0;
  return {
    cells,
    columnCount,
    hasContributionData: counts.size > 0,
    hasInvalidContributionPayload: hasDays && counts.size === 0 && Number(data && data.total_commits) > 0,
    months: withSpans(monthLabels(start, end, gridStart, lang), columnCount),
    placeholders: placeholderSlots(start, end, gridStart),
    weekdays: weekdayLabels(lang),
  };
}

export { buildContributionGraphModel, contributionCountText };
export type { HeatmapCell, HeatmapLabel, HeatmapModel, HeatmapSlot };
