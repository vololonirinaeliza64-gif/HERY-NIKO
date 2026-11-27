import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BakerySettings, Order, OrderStatus, Product } from '../types';
import { formatAriary } from '../utils/format';
import { SafeImage } from './SafeImage';

interface AdminPanelProps {
  onBackToStorefront: () => void;
  onStorefrontUpdated: () => void;
}

type AdminTab = 'products' | 'orders' | 'settings';

const CATEGORIES = [
  'Viennoiseries',
  'Brioches & Pains au lait',
  'Pains gourmands',
  'Spécialités',
];

const ORDER_STATUSES: OrderStatus[] = ['nouvelle', 'en_preparation', 'livree', 'annulee'];

const STUDIO_PHOTO_CHOICES = [
  { label: 'Brioche', url: '/src/assets/images/prod_brioche_1795779959238.jpg' },
  { label: 'Pain au lait', url: '/src/assets/images/prod_pain_lait_1795779958774.jpg' },
  { label: 'Cinnamon Roll', url: '/src/assets/images/prod_cinnamon_roll_1795779958417.jpg' },
  { label: 'Pain au chocolat', url: '/src/assets/images/prod_pain_chocolat_1795779957111.jpg' },
  { label: 'Donut', url: '/src/assets/images/prod_donut_1795779961070.jpg' },
  { label: 'Beignet', url: '/src/assets/images/prod_beignet_1795779960205.jpg' },
  { label: 'Pain aux raisins', url: '/src/assets/images/prod_pain_raisins_1795779960298.jpg' },
  { label: 'Croissant', url: '/src/assets/images/prod_croissant_1795779957248.jpg' },
  { label: 'Brioche tressée', url: '/src/assets/images/prod_brioche_tressee_1795779959419.jpg' },
  { label: 'Milk Bread', url: '/src/assets/images/prod_milk_bread_1795780812893.jpg' },
  { label: 'Banana Bread', url: '/src/assets/images/prod_banana_bread_1795779960891.jpg' },
  { label: 'Pain de coco', url: '/src/assets/images/prod_pain_coco_1795780812879.jpg' },
  { label: 'Pain à la vanille', url: '/src/assets/images/prod_pain_vanille_1795779968055.jpg' },
  { label: "Pain à l'ananas", url: '/src/assets/images/prod_pain_coco_ananas_1795779966999.jpg' },
  { label: 'Brioche au sucre', url: '/src/assets/images/prod_brioche_sucre_1795780810378.jpg' },
  { label: 'Pain à la cannelle', url: '/src/assets/images/prod_pain_cannelle_1795780811775.jpg' },
  { label: 'Pépites chocolat', url: '/src/assets/images/prod_pain_pepites_chocolat_1795780813076.jpg' },
  { label: 'Pain aux pommes', url: '/src/assets/images/prod_pain_pommes_patate_1795780027686.jpg' },
  { label: 'Patate douce', url: '/src/assets/images/prod_pain_patate_douce_1795780814165.jpg' },
  { label: 'Mofogasy', url: '/src/assets/images/prod_mofogasy_1795780086402.jpg' },
];

export function AdminPanel({ onBackToStorefront, onStorefrontUpdated }: AdminPanelProps) {
  const { t, i18n } = useTranslation();

  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem('luciano_admin_token')
  );
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<BakerySettings | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Viennoiseries',
    description: '',
    priceAr: '5000',
    imageUrl: STUDIO_PHOTO_CHOICES[0].url,
    isActive: true,
    isSpecialty: false,
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const authHeaders = (): HeadersInit =>
    token
      ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      : { 'Content-Type': 'application/json' };

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/admin/session', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
      } catch {
        setAuthenticated(false);
      }
    };
    void checkSession();
  }, [token]);

  const loadAdminData = async () => {
    setLoadingData(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const [prodRes, ordRes, setRes] = await Promise.all([
        fetch('/api/admin/products', { headers }),
        fetch('/api/admin/orders', { headers }),
        fetch('/api/admin/settings', { headers }),
      ]);
      if (prodRes.status === 401 || ordRes.status === 401 || setRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      const [prodJson, ordJson, setJson] = await Promise.all([
        prodRes.json(),
        ordRes.json(),
        setRes.json(),
      ]);
      setProducts(prodJson.products || []);
      setOrders(ordJson.orders || []);
      setSettings(setJson.settings || null);
    } catch {
      showNotice('error', t('admin.errorLoad'));
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authenticated) {
      void loadAdminData();
    }
  }, [authenticated]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t('admin.loginError'));
      }
      sessionStorage.setItem('luciano_admin_token', data.token);
      setToken(data.token);
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : t('admin.loginError'));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    sessionStorage.removeItem('luciano_admin_token');
    setToken(null);
    setAuthenticated(false);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setIsAddingProduct(true);
    setProductForm({
      name: '',
      category: 'Viennoiseries',
      description: '',
      priceAr: '5000',
      imageUrl: STUDIO_PHOTO_CHOICES[0].url,
      isActive: true,
      isSpecialty: false,
    });
  };

  const openEditModal = (product: Product) => {
    setIsAddingProduct(false);
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description,
      priceAr: String(product.priceAr),
      imageUrl: product.imageUrl,
      isActive: product.isActive,
      isSpecialty: product.isSpecialty,
    });
  };

  const closeProductModal = () => {
    setEditingProduct(null);
    setIsAddingProduct(false);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      showNotice('error', t('admin.errorFileSize'));
      return;
    }

    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error(t('admin.errorLoad')));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t('admin.errorLoad'));
      setProductForm((prev) => ({ ...prev, imageUrl: data.url }));
      showNotice('success', t('admin.noticeUploadSuccess'));
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : t('admin.errorLoad'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(productForm.priceAr);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      showNotice('error', t('admin.errorPrice'));
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        category: productForm.category,
        description: productForm.description.trim(),
        priceAr: Math.round(numericPrice),
        imageUrl: productForm.imageUrl.trim(),
        isActive: productForm.isActive,
        isSpecialty: productForm.isSpecialty,
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t('admin.errorLoad'));

      closeProductModal();
      await loadAdminData();
      onStorefrontUpdated();
      showNotice(
        'success',
        editingProduct ? t('admin.noticeProductSaved') : t('admin.noticeProductCreated')
      );
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : t('admin.errorLoad'));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ isActive: !product.isActive }),
      });
      if (!res.ok) throw new Error();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, isActive: !product.isActive } : p))
      );
      onStorefrontUpdated();
      showNotice(
        'success',
        !product.isActive
          ? t('admin.noticeActivated', { name: product.name })
          : t('admin.noticeDeactivated', { name: product.name })
      );
    } catch {
      showNotice('error', t('admin.errorLoad'));
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      onStorefrontUpdated();
      showNotice('success', t('admin.noticeDeleted', { name: product.name }));
    } catch {
      showNotice('error', t('admin.errorLoad'));
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showNotice('success', t('admin.noticeOrderUpdated', { id: orderId }));
    } catch {
      showNotice('error', t('admin.errorLoad'));
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({
          ...settings,
          ...(newPassword.trim() ? { newPassword: newPassword.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t('admin.errorLoad'));
      setSettings(data.settings);
      setNewPassword('');
      onStorefrontUpdated();
      showNotice('success', t('admin.noticeSettingsSaved'));
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : t('admin.errorLoad'));
    } finally {
      setSavingSettings(false);
    }
  };

  if (authenticated === null) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center text-sm text-[#6E4F3D]">
        {t('admin.checkingSession')}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <section className="max-w-md mx-auto py-16 sm:py-24 px-4">
        <button
          type="button"
          onClick={onBackToStorefront}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E4F3D] hover:text-[#432719] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('admin.backToShop')}</span>
        </button>

        <div className="bg-white border border-[#EADBC8] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#F7EDE0] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5 text-[#432719]" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#432719]">
            {t('admin.loginTitle')}
          </h1>
          <p className="mt-2 text-sm text-[#6E4F3D]">{t('admin.loginSubtitle')}</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[#432719] mb-1.5"
              >
                {t('admin.passwordLabel')}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('admin.passwordPlaceholder')}
                className="w-full px-4 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
              />
            </div>

            {loginError && (
              <p className="text-xs font-medium text-[#991B1B] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 px-4 rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-semibold hover:bg-[#2D190F] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loggingIn ? t('admin.loggingIn') : t('admin.loginButton')}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const translatedCat = t(`categories.${p.category}`, { defaultValue: p.category }).toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      translatedCat.includes(q)
    );
  });

  const newOrdersCount = orders.filter((o) => o.status === 'nouvelle').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'annulee')
    .reduce((sum, o) => sum + o.totalAr, 0);

  const dateLocale = i18n.language === 'en' ? 'en-GB' : 'fr-FR';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EADBC8]">
        <div>
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E4F3D] hover:text-[#432719] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('admin.backToStorefront')}</span>
          </button>
          <h1 className="font-display text-3xl font-semibold text-[#432719]">
            {t('admin.headerTitle')}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#EADBC8] bg-white text-sm font-medium text-[#432719] hover:bg-[#F7EDE0] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('admin.logout')}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
          role="status"
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 cursor-pointer"
            aria-label={t('admin.cancel')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F7EDE0] rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            tab === 'products'
              ? 'bg-white text-[#432719] shadow-sm'
              : 'text-[#6E4F3D] hover:text-[#432719]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{t('admin.tabProducts', { count: products.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            tab === 'orders'
              ? 'bg-white text-[#432719] shadow-sm'
              : 'text-[#6E4F3D] hover:text-[#432719]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{t('admin.tabOrders', { count: orders.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            tab === 'settings'
              ? 'bg-white text-[#432719] shadow-sm'
              : 'text-[#6E4F3D] hover:text-[#432719]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>{t('admin.tabSettings')}</span>
        </button>
      </div>

      {loadingData ? (
        <div className="py-12 text-center text-sm text-[#6E4F3D]">{t('admin.loading')}</div>
      ) : tab === 'products' ? (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-[#6E4F3D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('admin.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
              />
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-medium hover:bg-[#2D190F] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#BD8750]" />
              <span>{t('admin.addProduct')}</span>
            </button>
          </div>

          <div className="bg-white border border-[#EADBC8] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EADBC8] bg-[#FFF8ED] text-xs font-semibold text-[#6E4F3D]">
                    <th className="py-3.5 px-4">{t('admin.colProduct')}</th>
                    <th className="py-3.5 px-4">{t('admin.colCategory')}</th>
                    <th className="py-3.5 px-4">{t('admin.colPrice')}</th>
                    <th className="py-3.5 px-4">{t('admin.colStatus')}</th>
                    <th className="py-3.5 px-4 text-right">{t('admin.colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F7EDE0] text-sm">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FFF8ED]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-10 rounded-lg overflow-hidden bg-[#F7EDE0] shrink-0">
                            <SafeImage
                              src={product.imageUrl}
                              alt={product.name}
                              fallbackLabel={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-[#432719]">{product.name}</p>
                            {product.isSpecialty && (
                              <p className="text-xs text-[#9A6633]">{t('admin.specialtyBadge')}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#6E4F3D]">
                        {t(`categories.${product.category}`, { defaultValue: product.category })}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#432719] tabular-nums whitespace-nowrap">
                        {formatAriary(product.priceAr)}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(product)}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                            product.isActive ? 'text-[#065F46]' : 'text-[#6E4F3D]'
                          }`}
                        >
                          {product.isActive ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>{t('admin.statusActive')}</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>{t('admin.statusInactive')}</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="p-2 rounded-lg text-[#432719] hover:bg-[#F7EDE0] transition-colors cursor-pointer"
                            aria-label={t('admin.editAria', { name: product.name })}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(product)}
                            className="p-2 rounded-lg text-[#6E4F3D] hover:text-[#991B1B] hover:bg-[#FEE2E2]/50 transition-colors cursor-pointer"
                            aria-label={t('admin.deleteAria', { name: product.name })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : tab === 'orders' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#EADBC8] rounded-xl p-5">
              <p className="text-xs text-[#6E4F3D]">{t('admin.ordersTotal')}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#432719] tabular-nums">
                {orders.length}
              </p>
            </div>
            <div className="bg-white border border-[#EADBC8] rounded-xl p-5">
              <p className="text-xs text-[#6E4F3D]">{t('admin.ordersNew')}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#9A6633] tabular-nums">
                {newOrdersCount}
              </p>
            </div>
            <div className="bg-white border border-[#EADBC8] rounded-xl p-5">
              <p className="text-xs text-[#6E4F3D]">{t('admin.ordersRevenue')}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#432719] tabular-nums">
                {formatAriary(totalRevenue)}
              </p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-[#EADBC8] rounded-xl p-10 text-center text-sm text-[#6E4F3D]">
              {t('admin.ordersEmpty')}
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#EADBC8] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F7EDE0]">
                    <div>
                      <p className="text-xs text-[#6E4F3D] tabular-nums">
                        {order.id} · {new Date(order.createdAt).toLocaleString(dateLocale)}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#432719] mt-0.5">
                        {order.customerName} — {order.customerPhone}
                      </h3>
                      <p className="text-sm text-[#6E4F3D]">
                        {t('admin.delivery')} : {order.deliveryAddress}
                      </p>
                      {order.notes && (
                        <p className="text-xs text-[#9A6633] mt-1">
                          {t('admin.instructions')} : {order.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`${order.id}`}
                        className="px-3 py-2 rounded-lg border border-[#EADBC8] bg-[#FFF8ED] text-sm font-medium text-[#432719] focus:outline-none focus:border-[#BD8750]"
                      >
                        {ORDER_STATUSES.map((statusKey) => (
                          <option key={statusKey} value={statusKey}>
                            {t(`admin.orderStatus.${statusKey}`)}
                          </option>
                        ))}
                      </select>
                      <span className="font-display text-lg font-semibold text-[#432719] tabular-nums">
                        {formatAriary(order.totalAr)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${idx}`}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FFF8ED]"
                      >
                        <span className="text-[#432719]">
                          {item.quantity} × {item.productName}
                        </span>
                        <span className="text-[#6E4F3D] tabular-nums">
                          {formatAriary(item.lineTotalAr)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        settings && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-[#EADBC8] rounded-xl p-6 max-w-3xl space-y-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#432719]">
              {t('admin.settingsTitle')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldName')}
                </label>
                <input
                  type="text"
                  required
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldLocation')}
                </label>
                <input
                  type="text"
                  required
                  value={settings.location}
                  onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldPhone')}
                </label>
                <input
                  type="text"
                  required
                  value={settings.phoneDisplay}
                  onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldWhatsapp')}
                </label>
                <input
                  type="text"
                  required
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldHoursWeekday')}
                </label>
                <input
                  type="text"
                  required
                  value={settings.hoursWeekday}
                  onChange={(e) => setSettings({ ...settings, hoursWeekday: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldHoursSunday')}
                </label>
                <input
                  type="text"
                  required
                  value={settings.hoursSunday}
                  onChange={(e) => setSettings({ ...settings, hoursSunday: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#432719] mb-1">
                {t('admin.fieldSlogan')}
              </label>
              <input
                type="text"
                required
                value={settings.slogan}
                onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#432719] mb-1">
                {t('admin.fieldAboutTitle')}
              </label>
              <input
                type="text"
                required
                value={settings.aboutTitle}
                onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#432719] mb-1">
                {t('admin.fieldAboutText')}
              </label>
              <textarea
                rows={4}
                required
                value={settings.aboutText}
                onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
              />
            </div>

            <div className="pt-4 border-t border-[#EADBC8]">
              <label className="block text-xs font-medium text-[#432719] mb-1">
                {t('admin.fieldNewPassword')}
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t('admin.fieldNewPasswordPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm text-[#432719] focus:outline-none focus:border-[#BD8750]"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-semibold hover:bg-[#2D190F] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 text-[#BD8750]" />
              <span>{savingSettings ? t('admin.saving') : t('admin.saveSettings')}</span>
            </button>
          </form>
        )
      )}

      {/* Add/Edit Product Modal */}
      {(isAddingProduct || editingProduct) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D190F]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={
            editingProduct
              ? t('admin.modalEditTitle', { name: editingProduct.name })
              : t('admin.modalNewTitle')
          }
        >
          <div className="bg-white border border-[#EADBC8] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#EADBC8]">
              <h2 className="font-display text-2xl font-semibold text-[#432719]">
                {editingProduct
                  ? t('admin.modalEditTitle', { name: editingProduct.name })
                  : t('admin.modalNewTitle')}
              </h2>
              <button
                type="button"
                onClick={closeProductModal}
                className="p-2 rounded-lg hover:bg-[#F7EDE0] cursor-pointer"
                aria-label={t('admin.cancel')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#432719] mb-1">
                    {t('admin.fieldProductName')}
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm focus:outline-none focus:border-[#BD8750]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#432719] mb-1">
                    {t('admin.fieldProductPrice')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    required
                    value={productForm.priceAr}
                    onChange={(e) => setProductForm({ ...productForm, priceAr: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm tabular-nums focus:outline-none focus:border-[#BD8750]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldProductCategory')}
                </label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm focus:outline-none focus:border-[#BD8750]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`categories.${cat}`, { defaultValue: cat })}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#432719] mb-1">
                  {t('admin.fieldProductDescription')}
                </label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-sm focus:outline-none focus:border-[#BD8750]"
                />
              </div>

              {/* Photo URL + Upload + Studio Gallery */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-[#432719]">
                  {t('admin.fieldProductPhoto')}
                </label>

                <div className="flex items-center gap-3">
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F7EDE0] border border-[#EADBC8] shrink-0">
                    <SafeImage
                      src={productForm.imageUrl}
                      alt={productForm.name || t('admin.fieldProductPhoto')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={productForm.imageUrl}
                      onChange={(e) =>
                        setProductForm({ ...productForm, imageUrl: e.target.value })
                      }
                      placeholder="/src/assets/images/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#FFF8ED] border border-[#EADBC8] text-xs focus:outline-none focus:border-[#BD8750]"
                    />
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EADBC8] bg-white text-xs font-medium text-[#432719] hover:bg-[#F7EDE0] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingImage ? t('admin.uploadingPhoto') : t('admin.uploadPhoto')}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-[#6E4F3D] mb-1.5">{t('admin.chooseStudioPhoto')}</p>
                  <div className="grid grid-cols-7 gap-1.5">
                    {STUDIO_PHOTO_CHOICES.map((choice) => (
                      <button
                        key={choice.label}
                        type="button"
                        onClick={() => setProductForm({ ...productForm, imageUrl: choice.url })}
                        title={choice.label}
                        className={`aspect-square rounded-md overflow-hidden border-2 cursor-pointer ${
                          productForm.imageUrl === choice.url
                            ? 'border-[#BD8750]'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={choice.url}
                          alt={choice.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#432719] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isActive}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isActive: e.target.checked })
                    }
                    className="rounded border-[#EADBC8] text-[#432719]"
                  />
                  <span>{t('admin.checkboxActive')}</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-[#432719] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isSpecialty}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isSpecialty: e.target.checked })
                    }
                    className="rounded border-[#EADBC8] text-[#432719]"
                  />
                  <span>{t('admin.checkboxPopular')}</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#EADBC8] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeProductModal}
                  className="px-4 py-2.5 rounded-lg border border-[#EADBC8] text-sm font-medium text-[#432719] hover:bg-[#F7EDE0] cursor-pointer"
                >
                  {t('admin.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2.5 rounded-lg bg-[#432719] text-[#FFF8ED] text-sm font-semibold hover:bg-[#2D190F] disabled:opacity-60 cursor-pointer"
                >
                  {savingProduct ? t('admin.saving') : t('admin.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
