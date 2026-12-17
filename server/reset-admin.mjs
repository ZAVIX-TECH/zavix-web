#!/usr/bin/env node
/**
 * Server-side CLI tool to provision or reset the single owner admin account.
 * Usage:
 *   node server/reset-admin.mjs <email> <password> [name]
 *   docker compose exec web node server/reset-admin.mjs admin@zavixtechnologies.com "YourStrongPass123" "Boniface Mbogho"
 */
import { db, adminUsersRepo, adminSessionsRepo } from "./db.mjs";
import { hashPassword, validateEmail, validatePasswordStrength } from "./auth.mjs";

const [, , emailArg, passwordArg, nameArg] = process.argv;

if (!emailArg || !passwordArg) {
  console.error("Usage: node server/reset-admin.mjs <email> <password> [name]");
  process.exit(1);
}

if (!validateEmail(emailArg)) {
  console.error("Error: Invalid email address.");
  process.exit(1);
}

const strengthErr = validatePasswordStrength(passwordArg);
if (strengthErr) {
  console.error(`Error: ${strengthErr}`);
  process.exit(1);
}

const normalizedEmail = emailArg.trim().toLowerCase();
const hash = hashPassword(passwordArg);
const existingOwner = db.prepare("SELECT * FROM admin_users ORDER BY created_at ASC LIMIT 1").get();

if (existingOwner) {
  const now = new Date().toISOString();
  db.prepare(
    "UPDATE admin_users SET email = ?, name = ?, password_hash = ?, updated_at = ? WHERE id = ?"
  ).run(normalizedEmail, (nameArg || existingOwner.name).trim(), hash, now, existingOwner.id);
  adminSessionsRepo.revokeAllForUser(existingOwner.id);
  console.log(`✓ Updated owner admin credentials (${normalizedEmail}) and revoked all active sessions.`);
} else {
  const created = adminUsersRepo.create({
    email: normalizedEmail,
    name: (nameArg || "Zavix Owner").trim(),
    passwordHash: hash,
  });
  console.log(`✓ Provisioned owner admin account: ${created.email}`);
}
