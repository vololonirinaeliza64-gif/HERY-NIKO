import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SupportedLanguage } from '../i18n';

interface HeaderProps {
  brandName: string;
  cartCount: number;
  view: 'storefront' | 'admin';
  onNavigateView: (view: 'storefront' | 'admin') => void;
  onOpenCart: () => void;
}

const LANGUAGES: { code: SupportedLanguage; flag: string; short: string; label: string }[] = [
  { code: 'fr', flag: '🇫🇷', short: 'FR', label: 'Français' },
  { code: 'en', flag: '🇬🇧', short: 'EN', label: 'English' },
  { code: 'mg', flag: '🇲🇬', short: 'MG', label: 'Malagasy' },
];

export function Header({
  brandName,
  cartCount,
  view,
  onNavigateView,
  onOpenCart,
}: HeaderProps) {
  const { t, i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = (i18n.language as SupportedLanguage) || 'fr';
  const activeLanguage = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangDropdownOpen(false);
      }
    };
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleSelectLanguage = (code: SupportedLanguage) => {
    void i18n.changeLanguage(code);
    setLangDropdownOpen(false);
  };

  const handleSectionClick = (hash: string) => {
    setMobileOpen(false);
    if (view !== 'storefront') {
      onNavigateView('storefront');
      setTimeout(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF8ED]/95 backdrop-blur-md border-b border-[#EADBC8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#accueil"
          onClick={(e) => {
            e.preventDefault();
            handleSectionClick('#accueil');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#432719] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8750] rounded"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#6E4F3D]">
          <a
            href="#produits"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('#produits');
            }}
            className="hover:text-[#432719] hover:underline underline-offset-4 decoration-[#BD8750] transition-colors whitespace-nowrap shrink-0"
          >
            {t('nav.products')}
          </a>
          <a
            href="#wifi-gratuit"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('#wifi-gratuit');
            }}
            className="hover:text-[#432719] hover:underline underline-offset-4 decoration-[#BD8750] transition-colors whitespace-nowrap shrink-0"
          >
            {t('nav.wifi')}
          </a>
          <a
            href="#formations"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('#formations');
            }}
            className="hover:text-[#432719] hover:underline underline-offset-4 decoration-[#BD8750] transition-colors whitespace-nowrap shrink-0"
          >
            {t('nav.training')}
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('#contact');
            }}
            className="hover:text-[#432719] hover:underline underline-offset-4 decoration-[#BD8750] transition-colors whitespace-nowrap shrink-0"
          >
            {t('nav.contact')}
          </a>
          <button
            type="button"
            onClick={() => onNavigateView(view === 'admin' ? 'storefront' : 'admin')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'admin'
                ? 'text-[#432719] underline underline-offset-4 decoration-[#BD8750]'
                : 'hover:text-[#432719] hover:underline underline-offset-4 decoration-[#BD8750]'
            }`}
          >
            {view === 'admin' ? t('nav.backToShop') : t('nav.admin')}
          </button>
        </nav>

        {/* Zone 3: Desktop Language Dropdown + Primary Cart CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Desktop Language Dropdown */}
          <div className="relative hidden lg:block" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#EADBC8] bg-white text-xs font-semibold text-[#432719] hover:bg-[#F7EDE0] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8750]"
              aria-haspopup="listbox"
              aria-expanded={langDropdownOpen}
              aria-label={t('nav.languageAria')}
            >
              <span aria-hidden="true">{activeLanguage.flag}</span>
              <span>{activeLanguage.short}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6E4F3D] transition-transform duration-150 ${
                  langDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langDropdownOpen && (
              <div
                role="listbox"
                aria-label={t('nav.languageAria')}
                className="absolute right-0 mt-2 w-44 rounded-xl bg-white border border-[#EADBC8] shadow-xl py-1.5 z-50"
              >
                {LANGUAGES.map((lang) => {
                  const isSelected = lang.code === activeLanguage.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFF8ED] text-[#432719] font-semibold'
                          : 'text-[#6E4F3D] hover:bg-[#F7EDE0] hover:text-[#432719]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span aria-hidden="true">{lang.flag}</span>
                        <span>
                          {lang.short} · {lang.label}
                        </span>
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#BD8750]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-medium hover:bg-[#2D190F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8750]"
            aria-label={t('nav.openCartAria', { count: cartCount })}
          >
            <ShoppingBag className="w-4 h-4 text-[#BD8750]" strokeWidth={1.75} />
            <span>{t('nav.cart')}</span>
            <span className="tabular-nums font-semibold text-[#BD8750]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#EADBC8] text-[#432719] hover:bg-[#F7EDE0] transition-colors cursor-pointer"
            aria-label={mobileOpen ? t('nav.closeMenuAria') : t('nav.openMenuAria')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer with integrated language selector */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#EADBC8] bg-[#FFF8ED] px-4 py-4 space-y-3">
          {/* Language switcher inside hamburger menu */}
          <div className="pb-3 border-b border-[#EADBC8]">
            <p className="text-xs font-medium text-[#6E4F3D] mb-2">{t('nav.languageAria')}</p>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => {
                const isSelected = lang.code === activeLanguage.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelectLanguage(lang.code)}
                    aria-pressed={isSelected}
                    className={`py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#432719] text-[#FFF8ED] border-[#432719]'
                        : 'bg-white text-[#432719] border-[#EADBC8] hover:bg-[#F7EDE0]'
                    }`}
                  >
                    <span aria-hidden="true">{lang.flag}</span>
                    <span>{lang.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <a
              href="#accueil"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#accueil');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.home')}
            </a>
            <a
              href="#produits"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#produits');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.products')}
            </a>
            <a
              href="#populaires"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#populaires');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.popular')}
            </a>
            <a
              href="#wifi-gratuit"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#wifi-gratuit');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.wifi')}
            </a>
            <a
              href="#formations"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#formations');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.training')}
            </a>
            <a
              href="#apropos"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#apropos');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.about')}
            </a>
            <a
              href="#horaires"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#horaires');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.hours')}
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('#contact');
              }}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#432719] hover:bg-[#F7EDE0]"
            >
              {t('nav.contact')}
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateView(view === 'admin' ? 'storefront' : 'admin');
              }}
              className="w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium text-[#6E4F3D] hover:bg-[#F7EDE0]"
            >
              {view === 'admin' ? t('nav.backToShopFull') : t('nav.adminFull')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
