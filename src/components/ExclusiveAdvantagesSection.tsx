import {
  BookOpen,
  Briefcase,
  Coffee,
  FileSpreadsheet,
  FileText,
  Globe,
  GraduationCap,
  Laptop,
  MessageCircle,
  MonitorPlay,
  UserCheck,
  Wifi,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { buildWhatsAppUrl } from '../utils/format';
import { SafeImage } from './SafeImage';

const WIFI_SPACE_IMAGE = '/src/assets/images/cafe_wifi_space_1795780393514.jpg';
const TRAINING_IMAGE = '/src/assets/images/formation_informatique_1795780393725.jpg';

interface ExclusiveAdvantagesSectionProps {
  whatsappNumber: string;
}

export function ExclusiveAdvantagesSection({
  whatsappNumber,
}: ExclusiveAdvantagesSectionProps) {
  const { t } = useTranslation();

  const trainingWhatsappUrl = buildWhatsAppUrl(
    whatsappNumber || '+261378793621',
    t('whatsapp.trainingMessage')
  );

  return (
    <section
      id="avantages"
      className="py-16 sm:py-24 bg-white border-b border-[#EADBC8]"
      aria-labelledby="advantages-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-3xl mb-12 sm:mb-14 space-y-3">
          <p className="text-xs font-semibold text-[#BD8750] tracking-wider uppercase">
            {t('advantages.eyebrow')}
          </p>
          <h2
            id="advantages-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#432719] leading-tight [text-wrap:balance]"
          >
            {t('advantages.title')}
          </h2>
          <p className="text-base text-[#6E4F3D] leading-relaxed">
            {t('advantages.introPrefix')}{' '}
            <strong className="font-semibold text-[#432719] underline decoration-[#BD8750] decoration-2 underline-offset-4">
              {t('advantages.introWifi')}
            </strong>{' '}
            {t('advantages.introMiddle')}{' '}
            <strong className="font-semibold text-[#432719] underline decoration-[#BD8750] decoration-2 underline-offset-4">
              {t('advantages.introTraining')}
            </strong>
            .
          </p>
        </div>

        {/* Two Main Advantage Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* A. WI-FI GRATUIT */}
          <motion.article
            id="wifi-gratuit"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FFF8ED] border border-[#EADBC8] rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-12px_rgba(67,39,25,0.1)]"
          >
            <div>
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7EDE0]">
                <SafeImage
                  src={WIFI_SPACE_IMAGE}
                  alt={t('advantages.wifiTitle')}
                  fallbackLabel={t('advantages.wifiTag')}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-3 text-[#432719]">
                    <span className="w-12 h-12 rounded-2xl bg-[#432719] text-[#BD8750] inline-flex items-center justify-center shrink-0">
                      <Wifi className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-bold tracking-wide text-[#432719]">
                      {t('advantages.wifiTag')}
                    </span>
                  </div>

                  <span className="inline-flex items-center px-3.5 py-1.5 rounded-md bg-[#432719] text-[#FFF8ED] text-xs font-semibold tracking-wider">
                    {t('advantages.wifiBadge')}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#432719] leading-snug">
                    {t('advantages.wifiTitle')}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#6E4F3D] leading-relaxed">
                    {t('advantages.wifiDescription')}
                  </p>
                </div>

                <ul className="space-y-3 pt-3 border-t border-[#EADBC8]">
                  <li className="flex items-start gap-3 text-sm text-[#432719]">
                    <Wifi className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.wifiPoint1')}</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-[#432719]">
                    <Coffee className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.wifiPoint2')}</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-[#432719]">
                    <Globe className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.wifiPoint3')}</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-[#432719]">
                    <Briefcase className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.wifiPoint4')}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-6 sm:px-8 pb-6 sm:pb-8">
              <a
                href="#produits"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#432719] text-[#432719] text-sm font-semibold hover:bg-[#432719] hover:text-[#FFF8ED] transition-colors"
              >
                <span>{t('advantages.wifiCta')}</span>
              </a>
            </div>
          </motion.article>

          {/* B. FORMATION ET APPRENTISSAGE */}
          <motion.article
            id="formations"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FFF8ED] border border-[#EADBC8] rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-12px_rgba(67,39,25,0.1)]"
          >
            <div>
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7EDE0]">
                <SafeImage
                  src={TRAINING_IMAGE}
                  alt={t('advantages.trainingTitle')}
                  fallbackLabel={t('advantages.trainingTag')}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-3 text-[#432719]">
                    <span className="w-12 h-12 rounded-2xl bg-[#BD8750] text-[#FFF8ED] inline-flex items-center justify-center shrink-0">
                      <GraduationCap className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-bold tracking-wide text-[#BD8750]">
                      {t('advantages.trainingTag')}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#432719] leading-snug">
                    {t('advantages.trainingTitle')}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#6E4F3D] leading-relaxed">
                    {t('advantages.trainingDescription')}
                  </p>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EADBC8]">
                  <li className="flex items-start gap-2.5 text-sm text-[#432719]">
                    <Laptop className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem1')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-sm text-[#432719]">
                    <FileText className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem2')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-sm text-[#432719]">
                    <FileSpreadsheet className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem3')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-sm text-[#432719]">
                    <MonitorPlay className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem4')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-sm text-[#432719]">
                    <Globe className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem5')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-sm text-[#432719]">
                    <UserCheck className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem6')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-sm text-[#432719] sm:col-span-2">
                    <BookOpen className="w-4 h-4 text-[#BD8750] shrink-0 mt-0.5" />
                    <span>{t('advantages.trainingItem7')}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-6 sm:px-8 pb-6 sm:pb-8">
              <a
                href={trainingWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-[#256D43] text-white text-sm font-semibold hover:bg-[#1E5836] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('advantages.trainingCta')}</span>
              </a>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
