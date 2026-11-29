import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import { DEFAULT_STORE_CONFIG, PRODUCTS } from './src/data/products.ts';
import type { Product, StoreConfig } from './src/types/store.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, '.anyer-data');
const AUTH_FILE = path.join(DATA_DIR, 'seller-auth.json');
const STORE_FILE = path.join(DATA_DIR, 'store-data.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;

interface SellerAuthRecord {
  passcodeHash: string;
  recoveryQuestion: string;
  recoveryAnswerHash: string;
  backupKeyHash: string;
  updatedAt: string;
}

interface PersistedStoreData {
  products: Product[];
  storeConfig: StoreConfig;
}

const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request, res: Response, limit = 15): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= limit) {
    res.status(429).json({
      error: 'Demasiados intentos. Espera un minuto antes de volver a intentarlo.',
    });
    return false;
  }
  bucket.count += 1;
  return true;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(secret, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createBackupKey(): string {
  const partA = crypto.randomBytes(2).toString('hex').toUpperCase();
  const partB = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ANY-REC-${partA}-${partB}`;
}

function createSessionToken(): string {
  const payload = {
    role: 'seller',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  if (!safeEqualStrings(sigB64, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return decoded.role === 'seller' && typeof decoded.exp === 'number' && Date.now() < decoded.exp;
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

function requireSellerAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Sesión de vendedor no autorizada o expirada.' });
    return;
  }
  next();
}

function readAuthRecord(): SellerAuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as SellerAuthRecord;
    if (parsed && parsed.passcodeHash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeAuthRecord(record: SellerAuthRecord): void {
  ensureDataDir();
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), 'utf8');
}

function readStoreData(): PersistedStoreData {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as PersistedStoreData;
      if (parsed && Array.isArray(parsed.products) && parsed.storeConfig) {
        return parsed;
      }
    }
  } catch {
    // Fall back to defaults
  }
  return {
    products: PRODUCTS,
    storeConfig: DEFAULT_STORE_CONFIG,
  };
}

function writeStoreData(data: PersistedStoreData): void {
  ensureDataDir();
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getEnvPasscode(): string {
  return (process.env.SELLER_PASSCODE || '').trim();
}

function getEnvRecoveryKey(): string {
  return (process.env.SELLER_RECOVERY_KEY || '').trim();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // Public Storefront Data
  app.get('/api/store', (_req, res) => {
    const data = readStoreData();
    res.json(data);
  });

  // Seller Auth Status
  app.get('/api/seller/status', (req, res) => {
    const envPasscode = getEnvPasscode();
    const record = readAuthRecord();
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token));

    res.json({
      isConfigured: Boolean(envPasscode || record),
      managedByEnv: Boolean(envPasscode),
      recoveryQuestion: record?.recoveryQuestion ?? null,
      hasBackupKey: Boolean(record?.backupKeyHash),
      hasEnvRecoveryKey: Boolean(getEnvRecoveryKey()),
      authenticated,
    });
  });

  // One-Time First-Run Setup (only when no passcode exists yet)
  app.post('/api/seller/setup', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    if (getEnvPasscode() || readAuthRecord()) {
      res.status(409).json({
        error: 'La clave de vendedor ya fue configurada previamente.',
      });
      return;
    }

    const { passcode, recoveryQuestion, recoveryAnswer } = req.body as {
      passcode?: string;
      recoveryQuestion?: string;
      recoveryAnswer?: string;
    };

    const cleanPasscode = typeof passcode === 'string' ? passcode.trim() : '';
    const cleanQuestion =
      typeof recoveryQuestion === 'string' ? recoveryQuestion.trim() : '';
    const cleanAnswer =
      typeof recoveryAnswer === 'string' ? recoveryAnswer.trim().toLowerCase() : '';

    if (cleanPasscode.length < 4 || cleanPasscode.length > 100) {
      res.status(400).json({
        error: 'La clave debe tener entre 4 y 100 caracteres.',
      });
      return;
    }

    if (cleanQuestion.length < 5 || cleanAnswer.length < 2) {
      res.status(400).json({
        error: 'Configura una pregunta y una respuesta válida para recuperar tu clave.',
      });
      return;
    }

    const backupKey = createBackupKey();
    const record: SellerAuthRecord = {
      passcodeHash: hashSecret(cleanPasscode),
      recoveryQuestion: cleanQuestion,
      recoveryAnswerHash: hashSecret(cleanAnswer),
      backupKeyHash: hashSecret(backupKey),
      updatedAt: new Date().toISOString(),
    };

    writeAuthRecord(record);
    const token = createSessionToken();

    res.status(201).json({
      token,
      backupKey,
      recoveryQuestion: record.recoveryQuestion,
    });
  });

  // Seller Login
  app.post('/api/seller/login', (req, res) => {
    if (!checkRateLimit(req, res, 10)) return;

    const { passcode } = req.body as { passcode?: string };
    const candidate = typeof passcode === 'string' ? passcode.trim() : '';
    if (!candidate) {
      res.status(400).json({ error: 'Ingresa tu clave de vendedor.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    const record = readAuthRecord();

    if (!envPasscode && !record) {
      res.status(400).json({
        error: 'Aún no hay una clave configurada.',
      });
      return;
    }

    const valid = envPasscode
      ? safeEqualStrings(candidate, envPasscode)
      : Boolean(record && verifySecret(candidate, record.passcodeHash));

    if (!valid) {
      res.status(401).json({ error: 'Clave incorrecta. Inténtalo nuevamente.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token });
  });

  // Seller Password Recovery
  app.post('/api/seller/recover', (req, res) => {
    if (!checkRateLimit(req, res, 10)) return;

    if (getEnvPasscode()) {
      res.status(403).json({
        error:
          'La clave actual está administrada por la variable de entorno SELLER_PASSCODE.',
      });
      return;
    }

    const record = readAuthRecord();
    if (!record) {
      res.status(404).json({ error: 'No existe una cuenta configurada para recuperar.' });
      return;
    }

    const { mode, recoveryInput, newPasscode } = req.body as {
      mode?: 'question' | 'backupKey';
      recoveryInput?: string;
      newPasscode?: string;
    };

    const cleanInput = typeof recoveryInput === 'string' ? recoveryInput.trim() : '';
    const cleanNewPasscode = typeof newPasscode === 'string' ? newPasscode.trim() : '';

    if (!cleanInput) {
      res.status(400).json({ error: 'Ingresa el dato de recuperación.' });
      return;
    }

    if (cleanNewPasscode.length < 4 || cleanNewPasscode.length > 100) {
      res.status(400).json({
        error: 'La nueva clave debe tener entre 4 y 100 caracteres.',
      });
      return;
    }

    let verified = false;
    if (mode === 'backupKey') {
      const normalizedKey = cleanInput.toUpperCase();
      const envRecovery = getEnvRecoveryKey().toUpperCase();
      verified =
        verifySecret(normalizedKey, record.backupKeyHash) ||
        Boolean(envRecovery && safeEqualStrings(normalizedKey, envRecovery));
    } else {
      verified = verifySecret(cleanInput.toLowerCase(), record.recoveryAnswerHash);
    }

    if (!verified) {
      res.status(401).json({
        error:
          mode === 'backupKey'
            ? 'La llave maestra de respaldo no coincide.'
            : 'La respuesta de recuperación es incorrecta.',
      });
      return;
    }

    const updated: SellerAuthRecord = {
      ...record,
      passcodeHash: hashSecret(cleanNewPasscode),
      updatedAt: new Date().toISOString(),
    };
    writeAuthRecord(updated);

    const token = createSessionToken();
    res.json({ token });
  });

  // Authenticated: Change Seller Password
  app.post('/api/seller/change-password', requireSellerAuth, (req, res) => {
    if (getEnvPasscode()) {
      res.status(403).json({
        error:
          'La clave está fijada mediante SELLER_PASSCODE en secretos del entorno.',
      });
      return;
    }

    const record = readAuthRecord();
    if (!record) {
      res.status(404).json({ error: 'No se encontró configuración de clave.' });
      return;
    }

    const { currentPasscode, newPasscode } = req.body as {
      currentPasscode?: string;
      newPasscode?: string;
    };

    const cleanCurrent =
      typeof currentPasscode === 'string' ? currentPasscode.trim() : '';
    const cleanNew = typeof newPasscode === 'string' ? newPasscode.trim() : '';

    if (!verifySecret(cleanCurrent, record.passcodeHash)) {
      res.status(401).json({ error: 'La clave actual es incorrecta.' });
      return;
    }

    if (cleanNew.length < 4 || cleanNew.length > 100) {
      res.status(400).json({
        error: 'La nueva clave debe tener entre 4 y 100 caracteres.',
      });
      return;
    }

    writeAuthRecord({
      ...record,
      passcodeHash: hashSecret(cleanNew),
      updatedAt: new Date().toISOString(),
    });

    res.json({ ok: true });
  });

  // Authenticated: Update Recovery Question/Answer & Optionally Regenerate Backup Key
  app.post('/api/seller/update-recovery', requireSellerAuth, (req, res) => {
    const record = readAuthRecord();
    if (!record) {
      res.status(404).json({ error: 'Configura primero una clave local.' });
      return;
    }

    const { recoveryQuestion, recoveryAnswer, regenerateBackupKey } = req.body as {
      recoveryQuestion?: string;
      recoveryAnswer?: string;
      regenerateBackupKey?: boolean;
    };

    const cleanQuestion =
      typeof recoveryQuestion === 'string'
        ? recoveryQuestion.trim()
        : record.recoveryQuestion;
    const cleanAnswer =
      typeof recoveryAnswer === 'string' ? recoveryAnswer.trim().toLowerCase() : '';

    if (cleanQuestion.length < 5) {
      res.status(400).json({ error: 'La pregunta de recuperación es muy corta.' });
      return;
    }

    let nextBackupKey: string | undefined;
    let nextBackupHash = record.backupKeyHash;
    if (regenerateBackupKey) {
      nextBackupKey = createBackupKey();
      nextBackupHash = hashSecret(nextBackupKey);
    }

    const updated: SellerAuthRecord = {
      ...record,
      recoveryQuestion: cleanQuestion,
      recoveryAnswerHash: cleanAnswer
        ? hashSecret(cleanAnswer)
        : record.recoveryAnswerHash,
      backupKeyHash: nextBackupHash,
      updatedAt: new Date().toISOString(),
    };

    writeAuthRecord(updated);
    res.json({
      ok: true,
      recoveryQuestion: updated.recoveryQuestion,
      backupKey: nextBackupKey,
    });
  });

  // Authenticated: Save Catalog Products
  app.put('/api/store/products', requireSellerAuth, (req, res) => {
    const { products } = req.body as { products?: Product[] };
    if (!Array.isArray(products)) {
      res.status(400).json({ error: 'Lista de productos inválida.' });
      return;
    }
    const current = readStoreData();
    const updated: PersistedStoreData = { ...current, products };
    writeStoreData(updated);
    res.json(updated);
  });

  // Authenticated: Save Store Contact & Payment Config
  app.put('/api/store/config', requireSellerAuth, (req, res) => {
    const { storeConfig } = req.body as { storeConfig?: StoreConfig };
    if (!storeConfig || !storeConfig.contact || !storeConfig.payment) {
      res.status(400).json({ error: 'Configuración de tienda inválida.' });
      return;
    }
    const current = readStoreData();
    const updated: PersistedStoreData = { ...current, storeConfig };
    writeStoreData(updated);
    res.json(updated);
  });

  // Authenticated: Reset Catalog & Config to Factory Defaults
  app.post('/api/store/reset', requireSellerAuth, (_req, res) => {
    const resetData: PersistedStoreData = {
      products: PRODUCTS,
      storeConfig: DEFAULT_STORE_CONFIG,
    };
    writeStoreData(resetData);
    res.json(resetData);
  });

  // Vite Middleware in Dev / Static Serving in Production
  if (!IS_PRODUCTION) {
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
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ANYER] storefront server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
