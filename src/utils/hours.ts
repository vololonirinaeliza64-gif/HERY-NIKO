export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface DaySchedule {
  dayIndex: number; // 0 = Dimanche, 1 = Lundi, ..., 6 = Samedi
  dayKey: DayKey;
  label: string;
  hours: string;
  isClosed: boolean;
}

export const OFFICIAL_OPENING_HOURS: DaySchedule[] = [
  { dayIndex: 1, dayKey: 'monday', label: 'Lundi', hours: '07h00 – 19h00', isClosed: false },
  { dayIndex: 2, dayKey: 'tuesday', label: 'Mardi', hours: '07h00 – 19h00', isClosed: false },
  { dayIndex: 3, dayKey: 'wednesday', label: 'Mercredi', hours: '07h00 – 19h00', isClosed: false },
  { dayIndex: 4, dayKey: 'thursday', label: 'Jeudi', hours: '07h00 – 19h00', isClosed: false },
  { dayIndex: 5, dayKey: 'friday', label: 'Vendredi', hours: '07h00 – 19h00', isClosed: false },
  { dayIndex: 6, dayKey: 'saturday', label: 'Samedi', hours: '07h00 – 19h00', isClosed: false },
  { dayIndex: 0, dayKey: 'sunday', label: 'Dimanche', hours: 'Fermé', isClosed: true },
];

export interface MadagascarOpeningStatus {
  isOpen: boolean;
  statusLabel: 'Ouvert actuellement' | 'Fermé actuellement';
  madagascarTimeLabel: string;
  dayName: string;
  dayKey: DayKey;
  todayIndex: number;
}

export function getMadagascarOpeningStatus(now: Date = new Date()): MadagascarOpeningStatus {
  // Madagascar is strictly UTC+3 (EAT, no DST)
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const mgDate = new Date(utcMs + 3 * 60 * 60_000);

  const todayIndex = mgDate.getDay(); // 0 (Sun) - 6 (Sat)
  const hours = mgDate.getHours();
  const minutes = mgDate.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  const isWorkday = todayIndex >= 1 && todayIndex <= 6;
  const isWithinHours = totalMinutes >= 7 * 60 && totalMinutes < 19 * 60;
  const isOpen = isWorkday && isWithinHours;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const dayEntry = OFFICIAL_OPENING_HOURS.find((d) => d.dayIndex === todayIndex);

  return {
    isOpen,
    statusLabel: isOpen ? 'Ouvert actuellement' : 'Fermé actuellement',
    madagascarTimeLabel: `${hh}h${mm}`,
    dayName: dayEntry?.label || '',
    dayKey: dayEntry?.dayKey || 'monday',
    todayIndex,
  };
}
