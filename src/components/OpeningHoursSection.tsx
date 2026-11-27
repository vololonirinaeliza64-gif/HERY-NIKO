import { Clock, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OFFICIAL_OPENING_HOURS, type MadagascarOpeningStatus } from '../utils/hours';

interface OpeningHoursSectionProps {
  location: string;
  hoursWeekday: string;
  hoursSunday: string;
  status: MadagascarOpeningStatus;
}

export function OpeningHoursSection({
  location,
  hoursWeekday,
  hoursSunday,
  status,
}: OpeningHoursSectionProps) {
  const { t } = useTranslation();

  const translatedDayName = t(`hours.days.${status.dayKey}`);
  const translatedSundayValue =
    hoursSunday.trim().toLowerCase() === 'fermé' ? t('hours.closed') : hoursSunday;

  return (
    <section
      id="horaires"
      className="py-16 sm:py-20 bg-[#FFF8ED] border-t border-[#EADBC8]"
      aria-labelledby="hours-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left editorial intro & live status */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2.5 text-[#BD8750]">
              <Clock className="w-5 h-5" />
              <span className="text-xs font-semibold tracking-wider uppercase">
                {t('hours.eyebrow')}
              </span>
            </div>

            <h2
              id="hours-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#432719] leading-tight [text-wrap:balance]"
            >
              {t('hours.title')}
            </h2>

            <p className="text-base text-[#6E4F3D] leading-relaxed">{t('hours.description')}</p>

            <div className="p-5 rounded-2xl bg-white border border-[#EADBC8] space-y-3 shadow-[0_8px_24px_-12px_rgba(67,39,25,0.08)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#6E4F3D]">{t('hours.liveStatus')}</span>
                <span className="text-xs text-[#6E4F3D] tabular-nums">
                  {translatedDayName} · {status.madagascarTimeLabel} ({t('hours.madagascarLabel')})
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold ${
                  status.isOpen
                    ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                    : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
                }`}
                role="status"
                aria-live="polite"
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span>{status.isOpen ? t('hours.openNow') : t('hours.closedNow')}</span>
              </div>

              <div className="pt-2 border-t border-[#F7EDE0] flex items-center gap-2 text-sm text-[#432719]">
                <MapPin className="w-4 h-4 text-[#BD8750] shrink-0" />
                <span>{location}</span>
              </div>
            </div>
          </div>

          {/* Right 7-day schedule table */}
          <div className="lg:col-span-7 bg-white border border-[#EADBC8] rounded-2xl overflow-hidden shadow-[0_8px_24px_-12px_rgba(67,39,25,0.08)]">
            <div className="px-6 py-4 bg-[#F7EDE0] border-b border-[#EADBC8] flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-[#432719]">
                {t('hours.fullWeek')}
              </span>
              <span className="text-xs text-[#6E4F3D]">{t('hours.localTime')}</span>
            </div>

            <ul className="divide-y divide-[#F7EDE0]">
              {OFFICIAL_OPENING_HOURS.map((item) => {
                const isToday = item.dayIndex === status.todayIndex;
                const displayHours = item.isClosed ? translatedSundayValue : hoursWeekday;
                return (
                  <li
                    key={item.dayKey}
                    className={`px-6 py-4 flex items-center justify-between gap-4 text-sm sm:text-base transition-colors ${
                      isToday ? 'bg-[#FFF8ED] font-semibold text-[#432719]' : 'text-[#432719]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{t(`hours.days.${item.dayKey}`)}</span>
                      {isToday && (
                        <span className="text-xs font-medium text-[#BD8750]">
                          · {t('hours.today')}
                        </span>
                      )}
                    </span>

                    <span
                      className={`tabular-nums ${
                        item.isClosed ? 'text-[#991B1B] font-medium' : 'text-[#432719]'
                      }`}
                    >
                      {displayHours}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
