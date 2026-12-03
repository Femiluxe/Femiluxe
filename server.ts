import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const MANIFEST_PATH = path.resolve(DATA_DIR, 'media-manifest.json');
const ADMIN_AUTH_PATH = path.resolve(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Ephemeral in-memory fallback signing key if SESSION_SECRET is unset
const SESSION_SIGNING_SECRET =
  (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) ||
  crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface GalleryRecord {
  id: string;
  title: string;
  category:
    | 'Hair Styling'
    | 'Makeup'
    | 'Skin Care'
    | 'Nail Art'
    | 'Bridal Looks'
    | 'Salon Interior';
  caption: string;
  imageUrl: string | null;
}

interface TeamRecord {
  id: string;
  name: string;
  role: string;
  imageUrl: string | null;
}

interface MediaManifest {
  slots: Record<string, string | null>;
  gallery: GalleryRecord[];
  team: TeamRecord[];
  updatedAt: string;
}

const DEFAULT_SLOTS: Record<string, string | null> = {
  hero: '/src/assets/images/hero_femiluxe_salon_1796315991108.jpg',
  bridalMakeup: '/src/assets/images/indian_bridal_south_1796318487371.jpg',
  makeup: '/src/assets/images/service_makeup_bridal_1796315991457.jpg',
  hairStyling: '/src/assets/images/indian_hair_styling_1796318486596.jpg',
  skinCare: '/src/assets/images/indian_skin_care_1796318486268.jpg',
  nailArt: '/src/assets/images/service_nail_care_1796315991942.jpg',
  hairColour: '/src/assets/images/indian_hair_colour_1796318486720.jpg',
  salonInterior: '/src/assets/images/hero_femiluxe_salon_1796315991108.jpg',
  aboutUs: '/src/assets/images/hero_femiluxe_salon_1796315991108.jpg',
  promotionalBanner: '/src/assets/images/indian_skin_care_1796318486268.jpg',
};

const DEFAULT_GALLERY: GalleryRecord[] = [
  {
    id: 'gal-salon-interior',
    title: 'Illuminated Gold Styling Suite',
    category: 'Salon Interior',
    imageUrl: '/src/assets/images/hero_femiluxe_salon_1796315991108.jpg',
    caption: 'Private black marble & brushed gold styling stations at FEMILUXE.',
  },
  {
    id: 'gal-bridal-look',
    title: 'South Indian Bridal Elegance',
    category: 'Bridal Looks',
    imageUrl: '/src/assets/images/indian_bridal_south_1796318487371.jpg',
    caption: 'Traditional temple jewellery, jasmine braid & luminous bridal makeup.',
  },
  {
    id: 'gal-hair-waves',
    title: 'Sculpted Signature Waves',
    category: 'Hair Styling',
    imageUrl: '/src/assets/images/indian_hair_styling_1796318486596.jpg',
    caption: 'Luminous volume and sleek golden-pin editorial hair finishing.',
  },
  {
    id: 'gal-skin-ritual',
    title: 'Botanical Glow Facial',
    category: 'Skin Care',
    imageUrl: '/src/assets/images/indian_skin_care_1796318486268.jpg',
    caption: 'Calm candlelit skin therapy for restored hydration and luminosity.',
  },
  {
    id: 'gal-nail-art',
    title: '24K Gold Foil Manicure',
    category: 'Nail Art',
    imageUrl: '/src/assets/images/service_nail_care_1796315991942.jpg',
    caption: 'Pearl-finish manicure elevated with hand-placed metallic gold accents.',
  },
  {
    id: 'gal-makeup-artistry',
    title: 'Royal Occasion Makeup',
    category: 'Makeup',
    imageUrl: '/src/assets/images/service_makeup_bridal_1796315991457.jpg',
    caption: 'Soft-focus luminous complexion and golden shimmer eye detailing.',
  },
];

const DEFAULT_TEAM: TeamRecord[] = [
  {
    id: 'team-studio-specialists',
    name: 'FEMILUXE Beauty Specialists',
    role: 'Bridal, Hair & Skin Care Team',
    imageUrl: '/src/assets/images/indian_salon_team_1796318487941.jpg',
  },
];

function buildDefaultManifest(): MediaManifest {
  return {
    slots: { ...DEFAULT_SLOTS },
    gallery: DEFAULT_GALLERY.map((item) => ({ ...item })),
    team: DEFAULT_TEAM.map((member) => ({ ...member })),
    updatedAt: new Date().toISOString(),
  };
}

function readManifest(): MediaManifest {
  try {
    if (!fs.existsSync(MANIFEST_PATH)) {
      const initial = buildDefaultManifest();
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<MediaManifest>;
    return {
      slots: { ...DEFAULT_SLOTS, ...(parsed.slots || {}) },
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_GALLERY,
      team: Array.isArray(parsed.team) ? parsed.team : DEFAULT_TEAM,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return buildDefaultManifest();
  }
}

function writeManifest(manifest: MediaManifest): MediaManifest {
  const next: MediaManifest = {
    ...manifest,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function safeUnlinkUpload(imageUrl: string | null | undefined): void {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const filename = path.basename(imageUrl);
  if (!filename) return;
  const resolvedPath = path.resolve(UPLOADS_DIR, filename);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) return;
  try {
    if (fs.existsSync(resolvedPath)) {
      fs.unlinkSync(resolvedPath);
    }
  } catch {
    // Ignore file cleanup failures
  }
}

function isValidImageUrlInput(url: string): boolean {
  if (url.startsWith('/uploads/') || url.startsWith('/src/assets/images/')) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface StoredAdminAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

function readStoredAdminAuth(): StoredAdminAuth | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_PATH)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed as StoredAdminAuth;
    }
    return null;
  } catch {
    return null;
  }
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function verifyPasscode(candidate: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readStoredAdminAuth();
  if (!stored) return false;
  const derived = crypto.scryptSync(candidate, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

const VALID_GALLERY_CATEGORIES = new Set([
  'Hair Styling',
  'Makeup',
  'Skin Care',
  'Nail Art',
  'Bridal Looks',
  'Salon Interior',
]);

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '15mb' }));

  // Serve persistent uploaded salon images
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '30d',
      fallthrough: false,
    })
  );

  // Public media manifest endpoint
  app.get('/api/media', (_req, res) => {
    const manifest = readManifest();
    res.json(manifest);
  });

  // Admin auth status
  app.get('/api/admin/auth/status', (_req, res) => {
    const viaEnv = getEnvPasscode().length > 0;
    const claimed = Boolean(readStoredAdminAuth());
    res.json({
      configured: viaEnv || claimed,
      viaEnv,
    });
  });

  // First-run admin setup (atomically locked once claimed or if env passcode exists)
  app.post('/api/admin/auth/setup', (req, res) => {
    if (getEnvPasscode().length > 0 || readStoredAdminAuth() !== null) {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Choose an admin passcode between 8 and 128 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    const record: StoredAdminAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    try {
      fs.writeFileSync(ADMIN_AUTH_PATH, JSON.stringify(record, null, 2), { flag: 'wx' });
    } catch {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  // Admin login
  app.post('/api/admin/auth/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    if (!verifyPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  // Admin session check
  app.get('/api/admin/auth/verify', requireAdminAuth, (_req, res) => {
    res.json({ valid: true });
  });

  // Upload an image file (JPG, JPEG, PNG, WEBP) to persistent /uploads directory
  app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      res.status(400).json({
        error: 'Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP.',
      });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be under 8 MB.' });
      return;
    }

    const detected = detectImageType(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Invalid image binary signature.' });
      return;
    }

    const filename = `femiluxe-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  // Update a single-slot category image URL
  app.put('/api/admin/media/slot/:slotKey', requireAdminAuth, (req, res) => {
    const slotKey = String(req.params.slotKey || '');
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_SLOTS, slotKey)) {
      res.status(404).json({ error: 'Unknown image category.' });
      return;
    }

    const rawUrl = req.body?.url;
    if (rawUrl !== null && (typeof rawUrl !== 'string' || !isValidImageUrlInput(rawUrl.trim()))) {
      res.status(400).json({ error: 'Invalid image URL provided.' });
      return;
    }

    const manifest = readManifest();
    const prevUrl = manifest.slots[slotKey];
    const nextUrl = rawUrl === null ? null : rawUrl.trim();

    if (prevUrl && prevUrl !== nextUrl) {
      const stillReferenced =
        Object.entries(manifest.slots).some(([k, v]) => k !== slotKey && v === prevUrl) ||
        manifest.gallery.some((g) => g.imageUrl === prevUrl) ||
        manifest.team.some((t) => t.imageUrl === prevUrl);
      if (!stillReferenced) {
        safeUnlinkUpload(prevUrl);
      }
    }

    manifest.slots[slotKey] = nextUrl;
    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Remove a single-slot image
  app.delete('/api/admin/media/slot/:slotKey', requireAdminAuth, (req, res) => {
    const slotKey = String(req.params.slotKey || '');
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_SLOTS, slotKey)) {
      res.status(404).json({ error: 'Unknown image category.' });
      return;
    }

    const manifest = readManifest();
    const prevUrl = manifest.slots[slotKey];
    manifest.slots[slotKey] = null;

    if (prevUrl) {
      const stillReferenced =
        Object.values(manifest.slots).some((v) => v === prevUrl) ||
        manifest.gallery.some((g) => g.imageUrl === prevUrl) ||
        manifest.team.some((t) => t.imageUrl === prevUrl);
      if (!stillReferenced) {
        safeUnlinkUpload(prevUrl);
      }
    }

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Reset a single-slot image back to the Indian salon default
  app.post('/api/admin/media/slot/:slotKey/reset', requireAdminAuth, (req, res) => {
    const slotKey = String(req.params.slotKey || '');
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_SLOTS, slotKey)) {
      res.status(404).json({ error: 'Unknown image category.' });
      return;
    }

    const manifest = readManifest();
    const prevUrl = manifest.slots[slotKey];
    manifest.slots[slotKey] = DEFAULT_SLOTS[slotKey];

    if (prevUrl && prevUrl !== DEFAULT_SLOTS[slotKey]) {
      const stillReferenced =
        Object.values(manifest.slots).some((v) => v === prevUrl) ||
        manifest.gallery.some((g) => g.imageUrl === prevUrl) ||
        manifest.team.some((t) => t.imageUrl === prevUrl);
      if (!stillReferenced) {
        safeUnlinkUpload(prevUrl);
      }
    }

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Add a new Gallery item
  app.post('/api/admin/gallery', requireAdminAuth, (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';
    const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (!title || title.length > 100) {
      res.status(400).json({ error: 'Gallery title is required (max 100 chars).' });
      return;
    }
    if (!VALID_GALLERY_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid gallery category.' });
      return;
    }
    if (!imageUrl || !isValidImageUrlInput(imageUrl)) {
      res.status(400).json({ error: 'Valid uploaded image or URL is required.' });
      return;
    }

    const manifest = readManifest();
    const newItem: GalleryRecord = {
      id: `gal-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      title,
      category: category as GalleryRecord['category'],
      caption: caption.slice(0, 220) || `${category} showcase at FEMILUXE.`,
      imageUrl,
    };

    manifest.gallery.unshift(newItem);
    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Replace or update an existing Gallery item
  app.put('/api/admin/gallery/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id || '');
    const manifest = readManifest();
    const idx = manifest.gallery.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }

    const current = manifest.gallery[idx];
    const nextUrl =
      req.body?.imageUrl === null
        ? null
        : typeof req.body?.imageUrl === 'string' && isValidImageUrlInput(req.body.imageUrl.trim())
        ? req.body.imageUrl.trim()
        : current.imageUrl;

    if (current.imageUrl && current.imageUrl !== nextUrl) {
      safeUnlinkUpload(current.imageUrl);
    }

    manifest.gallery[idx] = {
      ...current,
      title:
        typeof req.body?.title === 'string' && req.body.title.trim()
          ? req.body.title.trim().slice(0, 100)
          : current.title,
      category:
        typeof req.body?.category === 'string' && VALID_GALLERY_CATEGORIES.has(req.body.category.trim())
          ? (req.body.category.trim() as GalleryRecord['category'])
          : current.category,
      caption:
        typeof req.body?.caption === 'string'
          ? req.body.caption.trim().slice(0, 220)
          : current.caption,
      imageUrl: nextUrl,
    };

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Delete a Gallery item
  app.delete('/api/admin/gallery/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id || '');
    const manifest = readManifest();
    const target = manifest.gallery.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }

    manifest.gallery = manifest.gallery.filter((item) => item.id !== id);
    safeUnlinkUpload(target.imageUrl);

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Add a Team photo
  app.post('/api/admin/team', requireAdminAuth, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const role = typeof req.body?.role === 'string' ? req.body.role.trim() : '';
    const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (!name || name.length > 80) {
      res.status(400).json({ error: 'Team member or group name is required.' });
      return;
    }
    if (!imageUrl || !isValidImageUrlInput(imageUrl)) {
      res.status(400).json({ error: 'Valid image upload or URL is required.' });
      return;
    }

    const manifest = readManifest();
    manifest.team.push({
      id: `team-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      role: role.slice(0, 100) || 'Beauty Specialist',
      imageUrl,
    });

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Replace or update a Team photo
  app.put('/api/admin/team/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id || '');
    const manifest = readManifest();
    const idx = manifest.team.findIndex((member) => member.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Team entry not found.' });
      return;
    }

    const current = manifest.team[idx];
    const nextUrl =
      req.body?.imageUrl === null
        ? null
        : typeof req.body?.imageUrl === 'string' && isValidImageUrlInput(req.body.imageUrl.trim())
        ? req.body.imageUrl.trim()
        : current.imageUrl;

    if (current.imageUrl && current.imageUrl !== nextUrl) {
      safeUnlinkUpload(current.imageUrl);
    }

    manifest.team[idx] = {
      ...current,
      name:
        typeof req.body?.name === 'string' && req.body.name.trim()
          ? req.body.name.trim().slice(0, 80)
          : current.name,
      role:
        typeof req.body?.role === 'string' && req.body.role.trim()
          ? req.body.role.trim().slice(0, 100)
          : current.role,
      imageUrl: nextUrl,
    };

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  // Delete a Team photo
  app.delete('/api/admin/team/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id || '');
    const manifest = readManifest();
    const target = manifest.team.find((member) => member.id === id);
    if (!target) {
      res.status(404).json({ error: 'Team entry not found.' });
      return;
    }

    manifest.team = manifest.team.filter((member) => member.id !== id);
    safeUnlinkUpload(target.imageUrl);

    const saved = writeManifest(manifest);
    res.json(saved);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FEMILUXE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
