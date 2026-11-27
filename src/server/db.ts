import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { BakerySettings, Order, OrderItem, OrderStatus, Product } from '../types.ts';
import { DEFAULT_BAKERY_SETTINGS, SEED_PRODUCTS } from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'luciano.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price_ar INTEGER NOT NULL CHECK (price_ar >= 0),
    image_url TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    is_specialty INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    total_ar INTEGER NOT NULL CHECK (total_ar >= 0),
    status TEXT NOT NULL DEFAULT 'nouvelle',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit_price_ar INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    line_total_ar INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS bakery_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
`);

function hashPassword(password: string, existingSalt?: string): string {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function initializeDatabase() {
  const now = new Date().toISOString();

  // Seed products only if table is empty, otherwise ensure default seed items get their unique photos if still on old shared paths
  const countRow = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  if (countRow.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (id, name, category, description, price_ar, image_url, is_active, is_specialty, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of SEED_PRODUCTS) {
      insertProduct.run(
        p.id,
        p.name,
        p.category,
        p.description,
        p.priceAr,
        p.imageUrl,
        p.isActive ? 1 : 0,
        p.isSpecialty ? 1 : 0,
        p.sortOrder,
        now,
        now
      );
    }
  } else {
    const uniqueImageMigrations: Record<string, { oldUrl: string; newUrl: string }> = {
      'brioche-au-sucre': {
        oldUrl: '/src/assets/images/prod_brioche_1795779959238.jpg',
        newUrl: '/src/assets/images/prod_brioche_sucre_1795780810378.jpg',
      },
      'milk-bread': {
        oldUrl: '/src/assets/images/prod_pain_lait_1795779958774.jpg',
        newUrl: '/src/assets/images/prod_milk_bread_1795780812893.jpg',
      },
      'pain-de-coco': {
        oldUrl: '/src/assets/images/prod_pain_coco_ananas_1795779966999.jpg',
        newUrl: '/src/assets/images/prod_pain_coco_1795780812879.jpg',
      },
      'pain-a-la-cannelle': {
        oldUrl: '/src/assets/images/prod_cinnamon_roll_1795779958417.jpg',
        newUrl: '/src/assets/images/prod_pain_cannelle_1795780811775.jpg',
      },
      'pain-aux-pepites-de-chocolat': {
        oldUrl: '/src/assets/images/prod_pain_chocolat_1795779957111.jpg',
        newUrl: '/src/assets/images/prod_pain_pepites_chocolat_1795780813076.jpg',
      },
      'pain-de-patate-douce': {
        oldUrl: '/src/assets/images/prod_pain_pommes_patate_1795780027686.jpg',
        newUrl: '/src/assets/images/prod_pain_patate_douce_1795780814165.jpg',
      },
    };
    const updateImg = db.prepare(
      'UPDATE products SET image_url = ? WHERE id = ? AND image_url = ?'
    );
    for (const [id, mig] of Object.entries(uniqueImageMigrations)) {
      updateImg.run(mig.newUrl, id, mig.oldUrl);
    }
  }

  // Seed bakery settings if missing
  const upsertSetting = db.prepare(`
    INSERT OR IGNORE INTO bakery_settings (key, value) VALUES (?, ?)
  `);
  (Object.entries(DEFAULT_BAKERY_SETTINGS) as [keyof BakerySettings, string][]).forEach(([key, value]) => {
    upsertSetting.run(key, value);
  });

  // Seed initial admin password hash if missing
  const adminHashRow = db
    .prepare('SELECT value FROM bakery_settings WHERE key = ?')
    .get('admin_password_hash') as { value: string } | undefined;

  if (!adminHashRow) {
    const initialPassword = process.env.ADMIN_PASSWORD?.trim() || 'luciano2026';
    upsertSetting.run('admin_password_hash', hashPassword(initialPassword));
  }
}

initializeDatabase();

interface ProductRow {
  id: string;
  name: string;
  category: string;
  description: string;
  price_ar: number;
  image_url: string;
  is_active: number;
  is_specialty: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    priceAr: row.price_ar,
    imageUrl: row.image_url,
    isActive: row.is_active === 1,
    isSpecialty: row.is_specialty === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listProducts(includeInactive = false): Product[] {
  const rows = (
    includeInactive
      ? db.prepare('SELECT * FROM products ORDER BY sort_order ASC, created_at ASC').all()
      : db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC').all()
  ) as unknown as ProductRow[];
  return rows.map(mapProduct);
}

export function getProductById(id: string): Product | null {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function createProduct(input: {
  name: string;
  category: string;
  description: string;
  priceAr: number;
  imageUrl: string;
  isActive?: boolean;
  isSpecialty?: boolean;
}): Product {
  const now = new Date().toISOString();
  const baseSlug = input.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = `${baseSlug || 'produit'}-${crypto.randomBytes(3).toString('hex')}`;
  const maxOrderRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM products').get() as {
    maxOrder: number;
  };
  const sortOrder = (maxOrderRow?.maxOrder ?? 0) + 1;

  db.prepare(`
    INSERT INTO products (id, name, category, description, price_ar, image_url, is_active, is_specialty, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.name.trim(),
    input.category.trim(),
    input.description.trim(),
    Math.max(0, Math.round(input.priceAr)),
    input.imageUrl.trim(),
    input.isActive === false ? 0 : 1,
    input.isSpecialty ? 1 : 0,
    sortOrder,
    now,
    now
  );

  return getProductById(id)!;
}

export function updateProduct(
  id: string,
  patch: Partial<{
    name: string;
    category: string;
    description: string;
    priceAr: number;
    imageUrl: string;
    isActive: boolean;
    isSpecialty: boolean;
    sortOrder: number;
  }>
): Product | null {
  const existing = getProductById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE products
    SET name = ?, category = ?, description = ?, price_ar = ?, image_url = ?, is_active = ?, is_specialty = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    patch.name !== undefined ? patch.name.trim() : existing.name,
    patch.category !== undefined ? patch.category.trim() : existing.category,
    patch.description !== undefined ? patch.description.trim() : existing.description,
    patch.priceAr !== undefined ? Math.max(0, Math.round(patch.priceAr)) : existing.priceAr,
    patch.imageUrl !== undefined ? patch.imageUrl.trim() : existing.imageUrl,
    patch.isActive !== undefined ? (patch.isActive ? 1 : 0) : existing.isActive ? 1 : 0,
    patch.isSpecialty !== undefined ? (patch.isSpecialty ? 1 : 0) : existing.isSpecialty ? 1 : 0,
    patch.sortOrder !== undefined ? patch.sortOrder : existing.sortOrder,
    now,
    id
  );

  return getProductById(id);
}

export function deleteProduct(id: string): boolean {
  const res = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return res.changes > 0;
}

export function getBakerySettings(): BakerySettings {
  const rows = db
    .prepare("SELECT key, value FROM bakery_settings WHERE key != 'admin_password_hash'")
    .all() as { key: keyof BakerySettings; value: string }[];
  const result: BakerySettings = { ...DEFAULT_BAKERY_SETTINGS };
  for (const row of rows) {
    if (row.key in result) {
      result[row.key] = row.value;
    }
  }
  return result;
}

export function updateBakerySettings(patch: Partial<BakerySettings>): BakerySettings {
  const upsert = db.prepare(`
    INSERT INTO bakery_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  const allowedKeys: (keyof BakerySettings)[] = [
    'name',
    'slogan',
    'location',
    'phoneDisplay',
    'whatsappNumber',
    'hoursWeekday',
    'hoursSunday',
    'aboutTitle',
    'aboutText',
    'craftNote',
  ];
  for (const key of allowedKeys) {
    if (patch[key] !== undefined) {
      upsert.run(key, String(patch[key]).trim());
    }
  }
  return getBakerySettings();
}

export function verifyAdminLogin(password: string): boolean {
  const row = db
    .prepare('SELECT value FROM bakery_settings WHERE key = ?')
    .get('admin_password_hash') as { value: string } | undefined;
  if (!row) return false;
  return verifyPassword(password, row.value);
}

export function updateAdminPassword(newPassword: string): void {
  const hashed = hashPassword(newPassword);
  db.prepare(`
    INSERT INTO bakery_settings (key, value) VALUES ('admin_password_hash', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(hashed);
}

export function createAdminSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days
  db.prepare('INSERT INTO admin_sessions (token, created_at, expires_at) VALUES (?, ?, ?)').run(
    token,
    now.toISOString(),
    expires.toISOString()
  );
  return token;
}

export function isValidAdminSession(token: string | undefined | null): boolean {
  if (!token) return false;
  const row = db
    .prepare('SELECT token, expires_at FROM admin_sessions WHERE token = ?')
    .get(token) as { token: string; expires_at: string } | undefined;
  if (!row) return false;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
    return false;
  }
  return true;
}

export function deleteAdminSession(token: string): void {
  db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
}

export function createOrder(input: {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
}): Order {
  if (!input.items.length) {
    throw new Error('Le panier est vide.');
  }

  const verifiedItems: OrderItem[] = [];
  let totalAr = 0;

  for (const reqItem of input.items) {
    const qty = Math.max(1, Math.min(999, Math.round(reqItem.quantity)));
    const product = getProductById(reqItem.productId);
    if (!product || !product.isActive) {
      throw new Error(`Produit indisponible : ${reqItem.productId}`);
    }
    const lineTotalAr = product.priceAr * qty;
    totalAr += lineTotalAr;
    verifiedItems.push({
      productId: product.id,
      productName: product.name,
      unitPriceAr: product.priceAr,
      quantity: qty,
      lineTotalAr,
    });
  }

  const now = new Date().toISOString();
  const countRow = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };
  const orderNumber = 1001 + (countRow?.count ?? 0);
  const orderId = `CMD-${orderNumber}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO orders (id, customer_name, customer_phone, delivery_address, notes, total_ar, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      input.customerName.trim(),
      input.customerPhone.trim(),
      input.deliveryAddress.trim(),
      (input.notes || '').trim(),
      totalAr,
      'nouvelle',
      now
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price_ar, quantity, line_total_ar)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const item of verifiedItems) {
      insertItem.run(
        orderId,
        item.productId,
        item.productName,
        item.unitPriceAr,
        item.quantity,
        item.lineTotalAr
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    id: orderId,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    deliveryAddress: input.deliveryAddress.trim(),
    notes: (input.notes || '').trim(),
    totalAr,
    status: 'nouvelle',
    createdAt: now,
    items: verifiedItems,
  };
}

interface OrderRow {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  notes: string;
  total_ar: number;
  status: OrderStatus;
  created_at: string;
}

interface OrderItemRow {
  id: number;
  order_id: string;
  product_id: string;
  product_name: string;
  unit_price_ar: number;
  quantity: number;
  line_total_ar: number;
}

export function listOrders(): Order[] {
  const orderRows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as unknown as OrderRow[];
  const itemRows = db.prepare('SELECT * FROM order_items ORDER BY id ASC').all() as unknown as OrderItemRow[];

  const itemsByOrder = new Map<string, OrderItem[]>();
  for (const row of itemRows) {
    const list = itemsByOrder.get(row.order_id) || [];
    list.push({
      id: row.id,
      orderId: row.order_id,
      productId: row.product_id,
      productName: row.product_name,
      unitPriceAr: row.unit_price_ar,
      quantity: row.quantity,
      lineTotalAr: row.line_total_ar,
    });
    itemsByOrder.set(row.order_id, list);
  }

  return orderRows.map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    deliveryAddress: row.delivery_address,
    notes: row.notes,
    totalAr: row.total_ar,
    status: row.status,
    createdAt: row.created_at,
    items: itemsByOrder.get(row.id) || [],
  }));
}

export function updateOrderStatus(id: string, status: OrderStatus): Order | null {
  const allowed: OrderStatus[] = ['nouvelle', 'en_preparation', 'livree', 'annulee'];
  if (!allowed.includes(status)) {
    throw new Error('Statut de commande invalide.');
  }
  const res = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  if (res.changes === 0) return null;
  const all = listOrders();
  return all.find((o) => o.id === id) || null;
}
