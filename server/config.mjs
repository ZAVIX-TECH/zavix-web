import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, "..");
export const DIST_DIR = path.join(ROOT_DIR, "dist");

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(ROOT_DIR, "data");

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT || 3001),
  siteUrl: (process.env.SITE_URL || "https://zavixtechnologies.com").replace(/\/+$/, ""),
  dataDir,
  dbPath: path.join(dataDir, "zavix.db"),
  uploadsDir: path.join(dataDir, "uploads"),

  // Admin auth (optional bootstrap env vars for first boot)
  adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
  adminName: (process.env.ADMIN_NAME || "Zavix Admin").trim(),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  sessionCookieName: "zavix_admin_session",
  sessionTtlMs: 1000 * 60 * 60 * 24 * 7, // 7 days

  // SMTP notifications (optional)
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "Zavix Website <no-reply@zavixtechnologies.com>",
    notifyEmail: process.env.NOTIFY_EMAIL || "hello@zavixtechnologies.com",
  },
};
