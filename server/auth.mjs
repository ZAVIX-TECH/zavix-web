import crypto from "node:crypto";
import { config } from "./config.mjs";
import { adminUsersRepo, adminSessionsRepo } from "./db.mjs";

const SCRYPT_KEYLEN = 64;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_LOCKOUT_MAP_SIZE = 5000;

// Bounded in-memory brute-force lockout map: key -> { count, lockedUntil, lastSeen }
const loginAttempts = new Map();

function pruneLockoutMap() {
  const now = Date.now();
  for (const [key, entry] of loginAttempts.entries()) {
    if (
      (entry.lockedUntil && now >= entry.lockedUntil) ||
      now - entry.lastSeen > LOCKOUT_WINDOW_MS * 2
    ) {
      loginAttempts.delete(key);
    }
  }
  // Hard cap to prevent OOM under credential-stuffing floods
  if (loginAttempts.size > MAX_LOCKOUT_MAP_SIZE) {
    const excess = loginAttempts.size - MAX_LOCKOUT_MAP_SIZE;
    let removed = 0;
    for (const key of loginAttempts.keys()) {
      loginAttempts.delete(key);
      if (++removed >= excess) break;
    }
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function validatePasswordStrength(password) {
  if (typeof password !== "string" || password.length < 10) {
    return "Password must be at least 10 characters long.";
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include uppercase, lowercase, and a number.";
  }
  return null;
}

export function validateEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function bootstrapAdminFromEnv() {
  if (adminUsersRepo.count() > 0) return;
  if (config.adminEmail && config.adminPassword) {
    const hash = hashPassword(config.adminPassword);
    adminUsersRepo.create({
      email: config.adminEmail,
      name: config.adminName,
      passwordHash: hash,
    });
    console.log(`[auth] Bootstrapped initial admin user: ${config.adminEmail}`);
  }
}

function hashSessionToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function isRequestHttps(req) {
  if (req.secure) return true;
  const proto = req.headers["x-forwarded-proto"];
  if (typeof proto === "string" && proto.split(",")[0].trim() === "https") {
    return true;
  }
  return false;
}

export function getClientIp(req) {
  const cfIp = req.headers["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp.trim()) {
    return cfIp.trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

export function getAttemptKey(req, email) {
  const ip = getClientIp(req);
  return `${ip}:${String(email || "").trim().toLowerCase()}`;
}

export function checkLockout(req, email) {
  const key = getAttemptKey(req, email);
  const entry = loginAttempts.get(key);
  if (!entry) return null;
  if (entry.lockedUntil && Date.now() < entry.lockedUntil) {
    const mins = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
    return `Too many failed login attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`;
  }
  if (entry.lockedUntil && Date.now() >= entry.lockedUntil) {
    loginAttempts.delete(key);
  }
  return null;
}

export function recordFailedAttempt(req, email) {
  if (loginAttempts.size >= MAX_LOCKOUT_MAP_SIZE) {
    pruneLockoutMap();
  }
  const key = getAttemptKey(req, email);
  const entry = loginAttempts.get(key) || { count: 0, lockedUntil: 0, lastSeen: Date.now() };
  entry.count += 1;
  entry.lastSeen = Date.now();
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    entry.lockedUntil = Date.now() + LOCKOUT_WINDOW_MS;
  }
  loginAttempts.set(key, entry);
}

export function clearFailedAttempts(req, email) {
  loginAttempts.delete(getAttemptKey(req, email));
}

export function createSession(req, res, user) {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + config.sessionTtlMs).toISOString();

  adminSessionsRepo.create({
    tokenHash,
    userId: user.id,
    userAgent: req.headers["user-agent"] || null,
    ipAddress: getClientIp(req),
    expiresAt,
  });
  adminUsersRepo.recordLogin(user.id);

  res.cookie(config.sessionCookieName, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isRequestHttps(req),
    maxAge: config.sessionTtlMs,
    path: "/",
  });

  return tokenHash;
}

export function getAuthenticatedSession(req) {
  const rawToken = req.cookies?.[config.sessionCookieName];
  if (!rawToken || typeof rawToken !== "string") return null;
  const tokenHash = hashSessionToken(rawToken);
  const session = adminSessionsRepo.findActive(tokenHash);
  if (!session) return null;
  return {
    tokenHash,
    user: {
      id: session.user_id,
      email: session.email,
      name: session.name,
      role: session.role,
      lastLoginAt: session.last_login_at,
    },
  };
}

export function revokeCurrentSession(req, res) {
  const rawToken = req.cookies?.[config.sessionCookieName];
  if (rawToken && typeof rawToken === "string") {
    adminSessionsRepo.revoke(hashSessionToken(rawToken));
  }
  res.clearCookie(config.sessionCookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: isRequestHttps(req),
    path: "/",
  });
}

export function requireAdmin(req, res, next) {
  const auth = getAuthenticatedSession(req);
  if (!auth) {
    return res.status(401).json({ error: "Unauthorized. Please sign in to the Admin Portal." });
  }
  req.adminAuth = auth;
  return next();
}

export function verifySameOrigin(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next(); // Non-browser / same-origin CLI requests
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  try {
    const parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host !== host) {
      return res.status(403).json({ error: "Forbidden cross-origin request." });
    }
  } catch {
    return res.status(403).json({ error: "Invalid request origin." });
  }
  return next();
}
