import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  createAdminSession,
  createOrder,
  createProduct,
  deleteAdminSession,
  deleteProduct,
  getBakerySettings,
  isValidAdminSession,
  listOrders,
  listProducts,
  updateAdminPassword,
  updateBakerySettings,
  updateOrderStatus,
  updateProduct,
  verifyAdminLogin,
} from './src/server/db.ts';
import type { OrderStatus } from './src/types.ts';

const PORT = 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

function getAdminToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.luciano_admin_session || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getAdminToken(req);
  if (!isValidAdminSession(token)) {
    res.status(401).json({ error: 'Authentification administrateur requise.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public Storefront endpoint
  app.get('/api/storefront', (_req, res) => {
    try {
      const products = listProducts(false);
      const settings = getBakerySettings();
      res.json({ products, settings });
    } catch (err) {
      console.error('Storefront load error:', err);
      res.status(500).json({ error: 'Impossible de charger la boutique.' });
    }
  });

  // Public Order creation endpoint
  app.post('/api/orders', (req, res) => {
    try {
      const { customerName, customerPhone, deliveryAddress, notes, items } = req.body ?? {};
      if (
        typeof customerName !== 'string' ||
        customerName.trim().length < 2 ||
        typeof customerPhone !== 'string' ||
        customerPhone.trim().length < 6
      ) {
        res.status(400).json({
          error: 'Veuillez renseigner votre nom et votre numéro de téléphone.',
        });
        return;
      }

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Votre panier est vide.' });
        return;
      }

      const cleanItems = items
        .filter(
          (item): item is { productId: string; quantity: number } =>
            Boolean(item) && typeof item.productId === 'string' && typeof item.quantity === 'number'
        )
        .map((item) => ({ productId: item.productId, quantity: item.quantity }));

      if (cleanItems.length === 0) {
        res.status(400).json({ error: 'Articles de commande invalides.' });
        return;
      }

      const order = createOrder({
        customerName: customerName.slice(0, 120),
        customerPhone: customerPhone.slice(0, 40),
        deliveryAddress: typeof deliveryAddress === 'string' ? deliveryAddress.slice(0, 240) : '',
        notes: typeof notes === 'string' ? notes.slice(0, 500) : '',
        items: cleanItems,
      });

      res.status(201).json({ order });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la création de commande.';
      res.status(400).json({ error: message });
    }
  });

  // Admin Auth endpoints
  app.get('/api/admin/session', (req, res) => {
    const token = getAdminToken(req);
    res.json({ authenticated: isValidAdminSession(token) });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !verifyAdminLogin(password)) {
      res.status(401).json({ error: 'Mot de passe administrateur incorrect.' });
      return;
    }

    const token = createAdminSession();
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    res.cookie('luciano_admin_session', token, {
      httpOnly: true,
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
      maxAge: 1000 * 60 * 60 * 24 * 7,
      path: '/',
    });
    res.json({ authenticated: true, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getAdminToken(req);
    if (token) deleteAdminSession(token);
    res.clearCookie('luciano_admin_session', { path: '/' });
    res.json({ authenticated: false });
  });

  // Protected Admin Products
  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    res.json({ products: listProducts(true) });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    try {
      const { name, category, description, priceAr, imageUrl, isActive, isSpecialty } = req.body ?? {};
      if (typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Le nom du produit est obligatoire.' });
        return;
      }
      if (typeof priceAr !== 'number' || !Number.isFinite(priceAr) || priceAr < 0) {
        res.status(400).json({ error: 'Le prix en Ariary doit être un nombre positif.' });
        return;
      }
      const product = createProduct({
        name: name.slice(0, 100),
        category: typeof category === 'string' && category.trim() ? category.slice(0, 60) : 'Spécialités',
        description: typeof description === 'string' ? description.slice(0, 300) : '',
        priceAr,
        imageUrl: typeof imageUrl === 'string' ? imageUrl.slice(0, 500) : '',
        isActive: isActive !== false,
        isSpecialty: Boolean(isSpecialty),
      });
      res.status(201).json({ product });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Erreur création produit.' });
    }
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    try {
      const id = String(req.params.id);
      const { name, category, description, priceAr, imageUrl, isActive, isSpecialty, sortOrder } = req.body ?? {};
      if (priceAr !== undefined && (typeof priceAr !== 'number' || !Number.isFinite(priceAr) || priceAr < 0)) {
        res.status(400).json({ error: 'Prix invalide.' });
        return;
      }
      const updated = updateProduct(id, {
        ...(typeof name === 'string' && name.trim() ? { name: name.slice(0, 100) } : {}),
        ...(typeof category === 'string' && category.trim() ? { category: category.slice(0, 60) } : {}),
        ...(typeof description === 'string' ? { description: description.slice(0, 300) } : {}),
        ...(typeof priceAr === 'number' ? { priceAr } : {}),
        ...(typeof imageUrl === 'string' ? { imageUrl: imageUrl.slice(0, 500) } : {}),
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
        ...(typeof isSpecialty === 'boolean' ? { isSpecialty } : {}),
        ...(typeof sortOrder === 'number' ? { sortOrder } : {}),
      });
      if (!updated) {
        res.status(404).json({ error: 'Produit introuvable.' });
        return;
      }
      res.json({ product: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Erreur modification produit.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id);
    const deleted = deleteProduct(id);
    if (!deleted) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Protected Admin Image Upload (base64 data URI saved cleanly to disk)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    try {
      const { dataUrl, filename } = req.body ?? {};
      if (typeof dataUrl !== 'string') {
        res.status(400).json({ error: 'Image manquante.' });
        return;
      }
      const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Format image non supporté (PNG, JPG ou WEBP uniquement).' });
        return;
      }
      const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 4 * 1024 * 1024) {
        res.status(400).json({ error: "L'image dépasse 4 Mo." });
        return;
      }
      const safeName =
        typeof filename === 'string'
          ? filename.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'photo'
          : 'photo';
      const outFile = `${safeName}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${ext}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, outFile), buffer);
      res.status(201).json({ url: `/uploads/${outFile}` });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Erreur lors de l'envoi." });
    }
  });

  // Protected Admin Orders
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: listOrders() });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    try {
      const id = String(req.params.id);
      const status = req.body?.status as OrderStatus;
      const updated = updateOrderStatus(id, status);
      if (!updated) {
        res.status(404).json({ error: 'Commande introuvable.' });
        return;
      }
      res.json({ order: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Statut invalide.' });
    }
  });

  // Protected Admin Bakery Settings
  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    res.json({ settings: getBakerySettings() });
  });

  app.patch('/api/admin/settings', requireAdmin, (req, res) => {
    try {
      const { newPassword, ...settingsPatch } = req.body ?? {};
      const updated = updateBakerySettings(settingsPatch);
      if (typeof newPassword === 'string' && newPassword.trim().length > 0) {
        if (newPassword.trim().length < 6) {
          res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
          return;
        }
        updateAdminPassword(newPassword.trim());
      }
      res.json({ settings: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Erreur mise à jour paramètres.' });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' &&
      fs.existsSync(path.join(distDir, 'index.html')));

  // Vite dev middleware or production static assets
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Boulangerie Luciano server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
