import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import multer from "multer";

import { config, DIST_DIR } from "./config.mjs";
import { postsRepo, inquiriesRepo, applicationsRepo, adminUsersRepo, adminSessionsRepo } from "./db.mjs";
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  validateEmail,
  bootstrapAdminFromEnv,
  getClientIp,
  checkLockout,
  recordFailedAttempt,
  clearFailedAttempts,
  createSession,
  getAuthenticatedSession,
  revokeCurrentSession,
  requireAdmin,
  verifySameOrigin,
} from "./auth.mjs";
import { sendInquiryNotification, sendApplicationNotification } from "./mailer.mjs";

bootstrapAdminFromEnv();
adminSessionsRepo.pruneExpired();

const app = express();

// Behind Caddy / Nginx reverse proxy
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false, // Allows external cover images & inline JSON-LD in index.html
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

// Rate limiters (keyed by real client IP via Cloudflare CF-Connecting-IP when proxied)
const globalApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  keyGenerator: (req) => getClientIp(req),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down and try again shortly." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => getClientIp(req),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please wait 15 minutes and try again." },
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: (req) => getClientIp(req),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions from this IP. Please try again in 15 minutes." },
});

app.use("/api", globalApiLimiter);
app.use("/api/admin", verifySameOrigin);

// File upload configuration & disk quota guard (prevents disk-fill DoS)
const MAX_UPLOADS_DIR_BYTES = Number(process.env.MAX_UPLOADS_BYTES || 1024 * 1024 * 1024); // 1 GB cap

function getUploadsDirSize() {
  let total = 0;
  try {
    for (const entry of fs.readdirSync(config.uploadsDir)) {
      const stat = fs.statSync(path.join(config.uploadsDir, entry));
      if (stat.isFile()) total += stat.size;
    }
  } catch {
    // ignore
  }
  return total;
}

function enforceUploadQuota(_req, res, next) {
  if (getUploadsDirSize() >= MAX_UPLOADS_DIR_BYTES) {
    return res.status(507).json({
      error: "File storage quota reached. Please email us directly at hello@zavixtechnologies.com.",
    });
  }
  return next();
}

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, config.uploadsDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase().replace(/[^a-z0-9.]/g, "").slice(0, 12);
      cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (ALLOWED_MIME_TYPES.has(file.mimetype) && ALLOWED_EXTENSIONS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type (${ext || file.mimetype}). Allowed: PDF, DOC, DOCX, TXT, JPG, PNG, WEBP.`));
    }
  },
});

function safeUnlinkUpload(storedName) {
  if (!storedName) return;
  const basename = path.basename(storedName);
  const fullPath = path.join(config.uploadsDir, basename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}

// ==========================================
// Health Check
// ==========================================
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// Public Blog Routes
// ==========================================
app.get("/api/posts", (req, res) => {
  const { category, tag, search } = req.query;
  const posts = postsRepo.list({
    status: "published",
    category: typeof category === "string" ? category : undefined,
    tag: typeof tag === "string" ? tag : undefined,
    search: typeof search === "string" ? search : undefined,
  });
  res.json(posts);
});

app.get("/api/posts/:slug", (req, res) => {
  const isAdmin = Boolean(getAuthenticatedSession(req));
  const post = postsRepo.findBySlug(req.params.slug, isAdmin);
  if (!post) {
    return res.status(404).json({ error: "Article not found." });
  }
  return res.json(post);
});

// ==========================================
// Public Inquiry & Career Submissions
// ==========================================
app.post("/api/inquiries", submitLimiter, enforceUploadQuota, upload.array("attachments", 5), (req, res) => {
  const { name, email, company, budget, projectType, message, requestCapabilitiesDeck } = req.body;

  if (!name?.trim() || !email?.trim() || !budget?.trim() || !projectType?.trim() || !message?.trim()) {
    for (const f of req.files || []) safeUnlinkUpload(f.filename);
    return res.status(400).json({ error: "Please fill in all required project inquiry fields." });
  }
  if (!validateEmail(email) || name.length > 200 || message.length > 10000) {
    for (const f of req.files || []) safeUnlinkUpload(f.filename);
    return res.status(400).json({ error: "Invalid email address or field length exceeded." });
  }

  const attachments = (req.files || []).map((f) => ({
    name: f.originalname,
    size: f.size,
    type: f.mimetype,
    storedName: f.filename,
  }));

  const inquiry = inquiriesRepo.create({
    name: name.trim(),
    email: email.trim(),
    company: company?.trim() || "",
    budget: budget.trim(),
    projectType: projectType.trim(),
    message: message.trim(),
    attachments,
    requestCapabilitiesDeck: requestCapabilitiesDeck === "true" || requestCapabilitiesDeck === true,
  });

  // Fire-and-forget SMTP alert
  sendInquiryNotification(inquiry);

  return res.status(201).json(inquiry);
});

app.post("/api/applications", submitLimiter, enforceUploadQuota, upload.single("resume"), (req, res) => {
  const { fullName, email, role, experience, portfolioUrl, coverLetter } = req.body;

  if (!fullName?.trim() || !email?.trim() || !role?.trim()) {
    if (req.file) safeUnlinkUpload(req.file.filename);
    return res.status(400).json({ error: "Full name, email, and role are required." });
  }
  if (!validateEmail(email) || fullName.length > 200 || (coverLetter && coverLetter.length > 10000)) {
    if (req.file) safeUnlinkUpload(req.file.filename);
    return res.status(400).json({ error: "Invalid email address or field length exceeded." });
  }

  if (!req.file) {
    return res.status(400).json({ error: "Please attach your CV / Resume (PDF or DOCX)." });
  }

  const application = applicationsRepo.create({
    fullName: fullName.trim(),
    email: email.trim(),
    role: role.trim(),
    experience: experience?.trim() || "",
    portfolioUrl: portfolioUrl?.trim() || "",
    coverLetter: coverLetter?.trim() || "",
    resumeName: req.file.originalname,
    resumeSize: req.file.size,
    resumeStoredName: req.file.filename,
  });

  // Fire-and-forget SMTP alert
  sendApplicationNotification(application);

  return res.status(201).json(application);
});

// ==========================================
// Admin Authentication & Account Management
// ==========================================
app.get("/api/admin/session", (req, res) => {
  const auth = getAuthenticatedSession(req);
  res.json({
    authenticated: Boolean(auth),
    user: auth?.user || null,
  });
});

app.post("/api/admin/login", authLimiter, (req, res) => {
  if (adminUsersRepo.count() === 0) {
    return res.status(503).json({ error: "Admin login is not configured on the server yet." });
  }

  const { email, password } = req.body || {};
  if (!validateEmail(email) || typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Please enter both your email and password." });
  }

  const lockoutMsg = checkLockout(req, email);
  if (lockoutMsg) {
    return res.status(429).json({ error: lockoutMsg });
  }

  const user = adminUsersRepo.findByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    recordFailedAttempt(req, email);
    return res.status(401).json({ error: "Invalid email or password." });
  }

  clearFailedAttempts(req, email);
  createSession(req, res, user);

  return res.json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      lastLoginAt: new Date().toISOString(),
    },
  });
});

app.post("/api/admin/logout", (req, res) => {
  revokeCurrentSession(req, res);
  res.json({ authenticated: false });
});

app.post("/api/admin/logout-all", requireAdmin, (req, res) => {
  adminSessionsRepo.revokeAllForUser(req.adminAuth.user.id);
  revokeCurrentSession(req, res);
  res.json({ authenticated: false });
});

app.post("/api/admin/change-password", requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Current password and new password are required." });
  }

  const rawUser = adminUsersRepo.findRawById(req.adminAuth.user.id);
  if (!rawUser || !verifyPassword(currentPassword, rawUser.password_hash)) {
    return res.status(401).json({ error: "Current password is incorrect." });
  }

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    return res.status(400).json({ error: strengthError });
  }

  adminUsersRepo.updatePassword(rawUser.id, hashPassword(newPassword));
  // Revoke all other sessions for security
  adminSessionsRepo.revokeAllForUser(rawUser.id, req.adminAuth.tokenHash);

  return res.json({ updated: true });
});

// ==========================================
// Protected Admin Routes
// ==========================================
app.get("/api/admin/posts", requireAdmin, (_req, res) => {
  res.json(postsRepo.list({ status: "all" }));
});

app.post("/api/admin/posts", requireAdmin, (req, res) => {
  const body = req.body || {};
  if (!body.title?.trim() || !body.excerpt?.trim() || !body.content?.trim()) {
    return res.status(400).json({ error: "Title, excerpt, and content are required." });
  }
  const created = postsRepo.create(body);
  return res.status(201).json(created);
});

app.put("/api/admin/posts/:id", requireAdmin, (req, res) => {
  const updated = postsRepo.update(req.params.id, req.body || {});
  if (!updated) {
    return res.status(404).json({ error: "Blog post not found." });
  }
  return res.json(updated);
});

app.delete("/api/admin/posts/:id", requireAdmin, (req, res) => {
  const deleted = postsRepo.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "Blog post not found." });
  }
  return res.json({ deleted: true });
});

app.get("/api/admin/inquiries", requireAdmin, (_req, res) => {
  res.json(inquiriesRepo.list());
});

app.patch("/api/admin/inquiries/:id", requireAdmin, (req, res) => {
  const ok = inquiriesRepo.updateStatus(req.params.id, req.body?.status);
  if (!ok) {
    return res.status(400).json({ error: "Invalid inquiry ID or status." });
  }
  return res.json({ updated: true });
});

app.delete("/api/admin/inquiries/:id", requireAdmin, (req, res) => {
  const removedAttachments = inquiriesRepo.delete(req.params.id);
  if (removedAttachments === null) {
    return res.status(404).json({ error: "Inquiry not found." });
  }
  for (const att of removedAttachments) {
    safeUnlinkUpload(att.storedName);
  }
  return res.json({ deleted: true });
});

app.get("/api/admin/applications", requireAdmin, (_req, res) => {
  res.json(applicationsRepo.list());
});

app.patch("/api/admin/applications/:id", requireAdmin, (req, res) => {
  const ok = applicationsRepo.updateStatus(req.params.id, req.body?.status);
  if (!ok) {
    return res.status(400).json({ error: "Invalid application ID or status." });
  }
  return res.json({ updated: true });
});

app.delete("/api/admin/applications/:id", requireAdmin, (req, res) => {
  const removedResume = applicationsRepo.delete(req.params.id);
  if (removedResume === null) {
    return res.status(404).json({ error: "Application not found." });
  }
  safeUnlinkUpload(removedResume);
  return res.json({ deleted: true });
});

app.get("/api/admin/uploads/:filename", requireAdmin, (req, res) => {
  const safeName = path.basename(req.params.filename || "");
  const filePath = path.join(config.uploadsDir, safeName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found." });
  }
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.download(filePath, safeName);
});

// ==========================================
// Dynamic Sitemap (Static Routes + Published Blog Posts)
// ==========================================
const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/services", changefreq: "monthly", priority: "0.9" },
  { path: "/work", changefreq: "monthly", priority: "0.8" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/careers", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "yearly", priority: "0.7" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
];

app.get("/sitemap.xml", (_req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const posts = postsRepo.list({ status: "published" });

  const staticEntries = STATIC_ROUTES.map(
    (r) => `  <url>
    <loc>${config.siteUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join("\n");

  const blogEntries = posts
    .map((p) => {
      const lastmod = (p.updatedAt || p.publishedAt || today).split("T")[0];
      return `  <url>
    <loc>${config.siteUrl}/blog/${encodeURIComponent(p.slug)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticEntries}
${blogEntries}
</urlset>`;

  res.header("Content-Type", "application/xml; charset=utf-8");
  res.send(xml);
});

// ==========================================
// Error Handler (including Multer errors)
// ==========================================
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err) {
    console.error("[server] Unhandled error:", err);
    return res.status(400).json({ error: err.message || "Unexpected server error." });
  }
  return res.status(500).json({ error: "Internal server error." });
});

// ==========================================
// Static Vite Frontend Serving + SPA Fallback
// ==========================================
if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      maxAge: config.isProd ? "7d" : 0,
      index: false,
    })
  );

  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) {
      return next();
    }
    return res.sendFile(path.join(DIST_DIR, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

if (process.env.ZAVIX_NO_LISTEN !== "true") {
  const server = app.listen(config.port, "0.0.0.0", () => {
    console.log(`✓ Zavix server listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  });
  // Mitigate Slowloris and hung socket exhaustion
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  server.requestTimeout = 30_000;
}

export default app;
