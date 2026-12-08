import crypto from 'crypto';
import Busboy from 'busboy';
import { getAll, findById, insertRow } from './db.js';

const TOKEN_SECRET = process.env.APP_KEY || 'simutu-fki-ums-spmi-secret-2026';

export function slugify(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { password, remember_token, ...safe } = user;
  return {
    ...safe,
    must_change_password: Boolean(safe.must_change_password),
  };
}

export function createSignedToken(userId) {
  const rand = crypto.randomBytes(16).toString('hex');
  const payload = `${userId}.${rand}`;
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('hex').slice(0, 24);
  return `${payload}.${sig}`;
}

export function verifySignedToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [userIdStr, rand, sig] = parts;
  const payload = `${userIdStr}.${rand}`;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('hex').slice(0, 24);
  if (sig !== expected) return null;
  const id = Number(userIdStr);
  return Number.isFinite(id) ? id : null;
}

export async function issueTokenForUser(userId) {
  const token = createSignedToken(userId);
  await insertRow('personal_access_tokens', {
    user_id: Number(userId),
    token,
    last_used_at: new Date().toISOString(),
  });
  return token;
}

export async function resolveAuthUser(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  const m = String(authHeader).match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const rawToken = m[1].trim();
  if (!rawToken) return null;

  const tokens = await getAll('personal_access_tokens');
  const rec = tokens.find((t) => t.token === rawToken);
  if (rec) {
    const u = await findById('users', rec.user_id);
    if (u) return { user: u, tokenId: rec.id };
  }

  // Fallback to stateless HMAC verification when running without persistent DB across cold starts
  const signedUserId = verifySignedToken(rawToken);
  if (signedUserId) {
    const u = await findById('users', signedUserId);
    if (u) return { user: u, tokenId: null };
  }
  return null;
}

export async function parseRequestBody(req) {
  if (req.body !== undefined && req.body !== null && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return { fields: req.body, files: {} };
  }

  const contentType = String(req.headers['content-type'] || req.headers['Content-Type'] || '').toLowerCase();

  if (contentType.includes('multipart/form-data')) {
    return new Promise((resolve, reject) => {
      const fields = {};
      const files = {};
      const busboy = Busboy({ headers: req.headers, limits: { fileSize: 15 * 1024 * 1024 } });

      busboy.on('field', (name, val) => {
        fields[name] = val;
      });

      busboy.on('file', (name, stream, info) => {
        const chunks = [];
        stream.on('data', (d) => chunks.push(d));
        stream.on('end', () => {
          files[name] = {
            fieldname: name,
            originalname: info?.filename || 'upload.bin',
            mimetype: info?.mimeType || 'application/octet-stream',
            buffer: Buffer.concat(chunks),
          };
        });
      });

      busboy.on('finish', () => resolve({ fields, files }));
      busboy.on('error', reject);

      if (Buffer.isBuffer(req.body)) {
        busboy.end(req.body);
      } else {
        req.pipe(busboy);
      }
    });
  }

  // JSON or plain text body
  const raw = await new Promise((resolve, reject) => {
    if (typeof req.body === 'string') return resolve(req.body);
    if (Buffer.isBuffer(req.body)) return resolve(req.body.toString('utf-8'));
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });

  if (!raw || !raw.trim()) {
    return { fields: {}, files: {} };
  }

  try {
    return { fields: JSON.parse(raw), files: {} };
  } catch {
    return { fields: {}, files: {} };
  }
}

export function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export function sendBinary(res, statusCode, buffer, filename, mimeType) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', String(buffer.length));
  res.end(buffer);
}
