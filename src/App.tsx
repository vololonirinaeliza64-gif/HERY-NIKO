import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Croissant,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { ExclusiveAdvantagesSection } from './components/ExclusiveAdvantagesSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Header } from './components/Header';
import { OpeningHoursSection } from './components/OpeningHoursSection';
import { ProductCard } from './components/ProductCard';
import { SafeImage } from './components/SafeImage';
import type { BakerySettings, CartItem, Product } from './types';
import { buildWhatsAppUrl, formatAriary } from './utils/format';
import { getMadagascarOpeningStatus, OFFICIAL_OPENING_HOURS } from './utils/hours';

const HERO_IMAGE = '/src/assets/images/hero_boulangerie_luciano_1795779957149.jpg';
const ABOUT_IMAGE = '/src/assets/images/about_artisan_baking_1795779956586.jpg';
const ALL_CATEGORY = '__ALL__';

const GALLERY_PHOTOS = [
  {
    src: '/src/assets/images/prod_croissant_1795779957248.jpg',
    captionKey: 'gallery.caption1',
  },
  {
    src: '/src/assets/images/prod_brioche_tressee_1795779959419.jpg',
    captionKey: 'gallery.caption2',
  },
  {
    src: '/src/assets/images/prod_pain_vanille_1795779968055.jpg',
    captionKey: 'gallery.caption3',
  },
  {
    src: '/src/assets/images/prod_mofogasy_1795780086402.jpg',
    captionKey: 'gallery.caption4',
  },
  {
    src: '/src/assets/images/prod_pain_pepites_chocolat_1795780813076.jpg',
    captionKey: 'gallery.caption5',
  },
  {
    src: '/src/assets/images/prod_pain_cannelle_1795780811775.jpg',
    captionKey: 'gallery.caption6',
  },
];

const FALLBACK_SETTINGS: BakerySettings = {
  name: 'BOULANGERIE LUCIANO',
  slogan: 'Le goût du bonheur, fraîchement préparé chaque jour.',
  location: 'Andapa, Région SAVA, Madagascar',
  phoneDisplay: '037 87 936 21',
  whatsappNumber: '+261378793621',
  hoursWeekday: '07h00 – 19h00',
  hoursSunday: 'Fermé',
  aboutTitle: 'Une maison gourmande, conviviale et tournée vers l’avenir',
  aboutText:
    'BOULANGERIE LUCIANO est un espace accueillant à Andapa qui réunit la boulangerie artisanale, la pâtisserie fine, un espace de restauration chaleureux, le Wi-Fi gratuit pour nos clients ainsi que des séances de formation et d’apprentissage informatique.',
  craftNote:
    'Savoir-faire quotidien, saveurs de la région SAVA et accueil chaleureux du lundi au samedi.',
};

export default function App() {
  const { t } = useTranslation();

  const [view, setView] = useState<'storefront' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'storefront'
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<BakerySettings>(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORY);
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('luciano_cart_v1');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [openingStatus, setOpeningStatus] = useState(() => getMadagascarOpeningStatus());

  useEffect(() => {
    const timer = setInterval(() => {
      setOpeningStatus(getMadagascarOpeningStatus());
    }, 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('luciano_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setView('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const fetchStorefront = useCallback(async () => {
    try {
      setLoadError(false);
      const res = await fetch('/api/storefront');
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      setProducts(data.products || []);
      if (data.settings) setSettings(data.settings);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStorefront();
  }, [fetchStorefront]);

  const navigateView = (nextView: 'storefront' | 'admin') => {
    setView(nextView);
    window.location.hash = nextView === 'admin' ? 'admin' : '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const quantityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.product.id, item.quantity);
    }
    return map;
  }, [cart]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return [ALL_CATEGORY, ...unique];
  }, [products]);

  const popularProducts = useMemo(
    () => products.filter((p) => p.isSpecialty).slice(0, 4),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === ALL_CATEGORY || p.category === selectedCategory;
      const localizedDesc = t(`productDescriptions.${p.id}`, { defaultValue: p.description });
      const localizedCat = t(`categories.${p.category}`, { defaultValue: p.category });
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        localizedDesc.toLowerCase().includes(q) ||
        localizedCat.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, searchQuery, t]);

  const displayedSlogan =
    settings.slogan.trim() === FALLBACK_SETTINGS.slogan ? t('hero.slogan') : settings.slogan;
  const displayedAboutTitle =
    settings.aboutTitle.trim() === FALLBACK_SETTINGS.aboutTitle
      ? t('about.title')
      : settings.aboutTitle;
  const displayedAboutText =
    settings.aboutText.trim() === FALLBACK_SETTINGS.aboutText
      ? t('about.text')
      : settings.aboutText;
  const displayedCraftNote =
    settings.craftNote.trim() === FALLBACK_SETTINGS.craftNote
      ? t('about.craftNote')
      : settings.craftNote;
  const displayedSundayHours =
    settings.hoursSunday.trim().toLowerCase() === 'fermé' ? t('hours.closed') : settings.hoursSunday;

  const directWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    t('whatsapp.directGreeting')
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED] text-[#432719]">
      <Header
        brandName={settings.name}
        cartCount={cartCount}
        view={view}
        onNavigateView={navigateView}
        onOpenCart={() => setCartOpen(true)}
      />

      {view === 'admin' ? (
        <main className="flex-1">
          <AdminPanel
            onBackToStorefront={() => navigateView('storefront')}
            onStorefrontUpdated={() => void fetchStorefront()}
          />
        </main>
      ) : (
        <main className="flex-1">
          {/* 1. HERO BANNER */}
          <section id="accueil" className="relative overflow-hidden border-b border-[#EADBC8]">
            <div className="relative min-h-[560px] lg:min-h-[640px] flex items-center">
              <div className="absolute inset-0">
                <SafeImage
                  src={HERO_IMAGE}
                  alt={`${settings.name} — ${t('hero.subtitle')}`}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#2D190F]/92 via-[#432719]/75 to-[#432719]/25"
                  aria-hidden="true"
                />
              </div>

              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-2xl space-y-6 text-[#FFF8ED]"
                >
                  <p className="text-sm text-[#EADBC8] tracking-wide">
                    <span>{settings.name}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{settings.location}</span>
                  </p>

                  <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight [text-wrap:balance]">
                    {t('hero.title')}
                  </h1>

                  <p className="text-lg sm:text-xl text-[#FFF8ED]/95 font-medium">
                    {t('hero.subtitle')}
                  </p>

                  <p className="font-display italic text-base sm:text-lg text-[#EADBC8] leading-relaxed max-w-xl">
                    « {displayedSlogan} »
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (cartCount > 0) {
                          setCartOpen(true);
                        } else {
                          document
                            .querySelector('#produits')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#BD8750] text-[#2D190F] text-sm font-semibold hover:bg-[#D4A36E] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{t('hero.orderNow')}</span>
                    </button>

                    <a
                      href="#produits"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#FFF8ED]/45 bg-[#432719]/45 backdrop-blur-sm text-[#FFF8ED] text-sm font-medium hover:bg-[#FFF8ED]/15 transition-colors whitespace-nowrap"
                    >
                      <span>{t('hero.discoverProducts')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 2. PRODUITS POPULAIRES */}
          {popularProducts.length > 0 && (
            <section
              id="populaires"
              className="py-16 sm:py-20 border-b border-[#EADBC8] bg-[#F7EDE0]/65"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="text-xs font-semibold text-[#BD8750] tracking-wider uppercase">
                      {t('popular.eyebrow')}
                    </p>
                    <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#432719] [text-wrap:balance]">
                      {t('popular.title')}
                    </h2>
                  </div>
                  <a
                    href="#produits"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#432719] hover:text-[#BD8750] transition-colors whitespace-nowrap"
                  >
                    <span>{t('popular.viewAll')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {popularProducts.map((item) => (
                    <article
                      key={item.id}
                      className="group bg-white border border-[#EADBC8] rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-12px_rgba(67,39,25,0.1)] hover:-translate-y-0.5 transition-transform duration-200"
                    >
                      <div>
                        <div className="aspect-[4/3] bg-[#F7EDE0] overflow-hidden">
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.name}
                            fallbackLabel={item.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="font-display text-lg font-semibold text-[#432719]">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#6E4F3D] line-clamp-2">
                            {t(`productDescriptions.${item.id}`, {
                              defaultValue: item.description,
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 pb-4 flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#432719] tabular-nums">
                          {formatAriary(item.priceAr)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="px-3.5 py-2 rounded-lg bg-[#432719] text-[#FFF8ED] text-xs font-medium hover:bg-[#2D190F] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t('popular.addToCart')}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 3. NOS AVANTAGES EXCLUSIFS : WI-FI GRATUIT & FORMATION */}
          <ExclusiveAdvantagesSection whatsappNumber={settings.whatsappNumber} />

          {/* 4. CATALOGUE COMPLET DES 20 PRODUITS */}
          <section id="produits" className="py-16 sm:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div>
                  <p className="text-xs font-semibold text-[#BD8750] tracking-wider uppercase">
                    {t('catalog.eyebrow')}
                  </p>
                  <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#432719] [text-wrap:balance]">
                    {t('catalog.title')}
                  </h2>
                </div>

                {/* Search Box */}
                <div className="relative w-full lg:w-72">
                  <Search className="w-4 h-4 text-[#6E4F3D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('catalog.searchPlaceholder')}
                    aria-label={t('catalog.searchAria')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#EADBC8] text-sm text-[#432719] placeholder:text-[#6E4F3D]/60 focus:outline-none focus:border-[#BD8750]"
                  />
                </div>
              </div>

              {/* Interactive Category Filter Tabs */}
              <div
                className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F7EDE0] rounded-xl w-fit mb-10"
                role="tablist"
                aria-label={t('catalog.filterAria')}
              >
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-white text-[#432719] shadow-sm'
                        : 'text-[#6E4F3D] hover:text-[#432719]'
                    }`}
                  >
                    {cat === ALL_CATEGORY
                      ? t('catalog.allCategories')
                      : t(`categories.${cat}`, { defaultValue: cat })}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-80 rounded-2xl bg-[#F7EDE0] animate-pulse border border-[#EADBC8]"
                    />
                  ))}
                </div>
              ) : loadError ? (
                <div className="p-8 rounded-2xl bg-white border border-[#EADBC8] text-center space-y-3">
                  <p className="text-sm text-[#991B1B]">{t('catalog.loadError')}</p>
                  <button
                    type="button"
                    onClick={() => void fetchStorefront()}
                    className="px-4 py-2 rounded-lg bg-[#432719] text-white text-sm font-medium cursor-pointer"
                  >
                    {t('catalog.retry')}
                  </button>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#EADBC8] text-center space-y-3">
                  <p className="font-display text-xl text-[#432719]">{t('catalog.emptySearch')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(ALL_CATEGORY);
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-lg border border-[#EADBC8] text-sm font-medium text-[#432719] hover:bg-[#F7EDE0] cursor-pointer"
                  >
                    {t('catalog.showAll')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantityInCart={quantityMap.get(product.id) || 0}
                      onAdd={addToCart}
                      onUpdateQuantity={updateCartQuantity}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 5. SECTION À PROPOS */}
          <section id="apropos" className="py-16 sm:py-24 border-y border-[#EADBC8] bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-[#F7EDE0] border border-[#EADBC8]">
                  <SafeImage
                    src={ABOUT_IMAGE}
                    alt={`${settings.name} — ${t('about.pillarBakery')}`}
                    className="w-full h-full min-h-[320px] object-cover"
                  />
                </div>

                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <p className="text-xs font-semibold text-[#BD8750] tracking-wider uppercase">
                    {t('about.eyebrow')} · {settings.location}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#432719] leading-tight [text-wrap:balance]">
                    {displayedAboutTitle}
                  </h2>
                  <p className="text-base text-[#6E4F3D] leading-relaxed">{displayedAboutText}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FFF8ED] border border-[#EADBC8]">
                      <Croissant className="w-5 h-5 text-[#BD8750] shrink-0" />
                      <span className="text-sm font-medium text-[#432719]">
                        {t('about.pillarBakery')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FFF8ED] border border-[#EADBC8]">
                      <UtensilsCrossed className="w-5 h-5 text-[#BD8750] shrink-0" />
                      <span className="text-sm font-medium text-[#432719]">
                        {t('about.pillarDining')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FFF8ED] border border-[#EADBC8]">
                      <Wifi className="w-5 h-5 text-[#BD8750] shrink-0" />
                      <span className="text-sm font-medium text-[#432719]">
                        {t('about.pillarWifi')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FFF8ED] border border-[#EADBC8]">
                      <GraduationCap className="w-5 h-5 text-[#BD8750] shrink-0" />
                      <span className="text-sm font-medium text-[#432719]">
                        {t('about.pillarTraining')}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#6E4F3D] pt-2 border-t border-[#EADBC8]">
                    {displayedCraftNote}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 6. GALERIE PHOTOS */}
          <section id="galerie" className="py-16 sm:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10">
                <p className="text-xs font-semibold text-[#BD8750] tracking-wider uppercase">
                  {t('gallery.eyebrow')}
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#432719] [text-wrap:balance]">
                  {t('gallery.title')}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {GALLERY_PHOTOS.map((photo) => {
                  const caption = t(photo.captionKey);
                  return (
                    <figure
                      key={photo.captionKey}
                      className="group bg-white border border-[#EADBC8] rounded-2xl overflow-hidden shadow-[0_8px_24px_-12px_rgba(67,39,25,0.08)]"
                    >
                      <div className="aspect-[4/3] bg-[#F7EDE0] overflow-hidden">
                        <SafeImage
                          src={photo.src}
                          alt={caption}
                          fallbackLabel={caption}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <figcaption className="px-5 py-3.5 text-sm font-medium text-[#432719]">
                        {caption}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 7. NOS HORAIRES D'OUVERTURE */}
          <OpeningHoursSection
            location={settings.location}
            hoursWeekday={settings.hoursWeekday}
            hoursSunday={settings.hoursSunday}
            status={openingStatus}
          />

          {/* 8. CONTACT & LOCALISATION */}
          <section id="contact" className="py-16 sm:py-20 bg-[#432719] text-[#FFF8ED]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <p className="text-xs font-semibold text-[#BD8750] tracking-wider uppercase">
                    {t('contact.eyebrow')}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold [text-wrap:balance]">
                    {settings.name}
                  </h2>
                  <p className="text-base text-[#EADBC8] max-w-2xl leading-relaxed">
                    {t('contact.description')}
                  </p>

                  {/* Opening Hours Card inside Contact */}
                  <div className="p-5 rounded-2xl bg-[#2D190F] border border-[#BD8750]/25 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#FFF8ED]">
                        <Clock className="w-4 h-4 text-[#BD8750]" />
                        <span>{t('hours.title')}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                          openingStatus.isOpen
                            ? 'bg-[#065F46] text-[#ECFDF5]'
                            : 'bg-[#7F1D1D] text-[#FEF2F2]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {openingStatus.isOpen ? t('hours.openNow') : t('hours.closedNow')}
                        </span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5 text-xs pt-2 border-t border-[#BD8750]/20">
                      {OFFICIAL_OPENING_HOURS.map((day) => (
                        <div
                          key={day.dayKey}
                          className={`flex items-center justify-between gap-2 ${
                            day.dayIndex === openingStatus.todayIndex
                              ? 'text-[#BD8750] font-semibold'
                              : 'text-[#EADBC8]'
                          }`}
                        >
                          <span>{t(`hours.shortDays.${day.dayKey}`)}</span>
                          <span className="tabular-nums">
                            {day.isClosed ? displayedSundayHours : settings.hoursWeekday}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 bg-[#2D190F] border border-[#BD8750]/25 rounded-2xl p-6 sm:p-8 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#BD8750] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#EADBC8]">{t('contact.locationLabel')}</p>
                      <p className="text-base font-medium text-[#FFF8ED]">{settings.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-[#BD8750] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#EADBC8]">{t('contact.phoneWhatsappLabel')}</p>
                      <p className="text-base font-semibold text-[#FFF8ED] tabular-nums">
                        {settings.phoneDisplay} · {t('contact.whatsappPrefix')} :{' '}
                        {settings.whatsappNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#BD8750] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#EADBC8]">
                        {t('contact.hoursLabel', { time: openingStatus.madagascarTimeLabel })}
                      </p>
                      <p className="text-sm font-medium text-[#FFF8ED]">
                        {t('contact.hoursLine', {
                          weekday: settings.hoursWeekday,
                          sunday: displayedSundayHours,
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={`tel:${settings.whatsappNumber.replace(/\s+/g, '')}`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#BD8750] text-[#2D190F] text-sm font-semibold hover:bg-[#D4A36E] transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{t('contact.callButton', { phone: settings.phoneDisplay })}</span>
                    </a>

                    <a
                      href={directWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#256D43] text-white text-sm font-semibold hover:bg-[#1E5836] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t('contact.whatsappButton')}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* FOOTER */}
      <footer className="bg-[#2D190F] text-[#EADBC8] border-t border-[#BD8750]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>
            {t('footer.rights', {
              year: new Date().getFullYear(),
              name: settings.name,
              location: settings.location,
            })}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#produits" onClick={() => setView('storefront')} className="hover:text-white">
              {t('nav.products')}
            </a>
            <a
              href="#wifi-gratuit"
              onClick={() => setView('storefront')}
              className="hover:text-white"
            >
              {t('nav.wifi')}
            </a>
            <a
              href="#formations"
              onClick={() => setView('storefront')}
              className="hover:text-white"
            >
              {t('nav.training')}
            </a>
            <a href="#horaires" onClick={() => setView('storefront')} className="hover:text-white">
              {t('nav.hours')}
            </a>
            <a href="#contact" onClick={() => setView('storefront')} className="hover:text-white">
              {t('nav.contact')}
            </a>
            <button
              type="button"
              onClick={() => navigateView(view === 'admin' ? 'storefront' : 'admin')}
              className="hover:text-white cursor-pointer"
            >
              {t('nav.adminFull')}
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
      />

      {view === 'storefront' && !cartOpen && (
        <FloatingWhatsApp
          whatsappNumber={settings.whatsappNumber}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />
      )}
    </div>
  );
}
