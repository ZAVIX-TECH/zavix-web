import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.mjs";

fs.mkdirSync(config.dataDir, { recursive: true });
fs.mkdirSync(config.uploadsDir, { recursive: true });

export const db = new DatabaseSync(config.dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA synchronous = NORMAL;");
db.exec("PRAGMA busy_timeout = 5000;");
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS blog_posts (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    cover_image TEXT NOT NULL DEFAULT '',
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    author_avatar TEXT NOT NULL DEFAULT '',
    published_at TEXT NOT NULL,
    updated_at TEXT,
    read_time TEXT NOT NULL,
    category TEXT NOT NULL,
    tags_json TEXT NOT NULL DEFAULT '[]',
    is_featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published'
  );

  CREATE TABLE IF NOT EXISTS project_inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    budget TEXT NOT NULL,
    project_type TEXT NOT NULL,
    message TEXT NOT NULL,
    attachments_json TEXT NOT NULL DEFAULT '[]',
    request_capabilities_deck INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new'
  );

  CREATE TABLE IF NOT EXISTS career_applications (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    experience TEXT,
    portfolio_url TEXT,
    resume_name TEXT NOT NULL,
    resume_size INTEGER NOT NULL,
    resume_stored_name TEXT NOT NULL,
    cover_letter TEXT,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new'
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    user_agent TEXT,
    ip_address TEXT,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    revoked_at TEXT,
    FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_admin_sessions_user_id ON admin_sessions(user_id);
`);

const SEED_POSTS = [
  {
    id: "post-1",
    slug: "architecting-multi-tenant-saas-postgres-rls",
    title: "Architecting Multi-Tenant SaaS with PostgreSQL Row-Level Security",
    excerpt:
      "How we design scalable, secure, and isolated multi-tenant architectures without the operational overhead of separate databases per tenant.",
    coverImage:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    author: {
      name: "Boniface Mbogho",
      role: "Lead Systems Architect at Zavix",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    },
    publishedAt: "2026-04-12T09:00:00.000Z",
    readTime: "6 min read",
    category: "Architecture",
    tags: ["PostgreSQL", "SaaS", "Security", "Backend"],
    isFeatured: true,
    status: "published",
    content: `Multi-tenancy is one of the foundational design choices when building modern SaaS platforms. Getting it right early dictates your infrastructure costs, data isolation compliance, and development velocity for years to come.

Historically, engineering teams faced a binary choice:

1. **Database-per-tenant**: Clean isolation, but horrific operational cost when managing schema migrations across hundreds of tenant databases.
2. **Shared-database with application-level filtering**: Cheap and unified, but one missing \`WHERE tenant_id = ?\` clause in an ORM query can cause a catastrophic data breach.

### The Modern Middle Ground: Postgres Row-Level Security (RLS)

PostgreSQL Row-Level Security allows you to enforce isolation at the database engine level itself. Even if your application code executes \`SELECT * FROM invoices\`, the database will automatically filter results strictly to rows the current session is authorized to view.

\`\`\`sql
-- Enable RLS on the table
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- Define tenant isolation policy
CREATE POLICY workspace_isolation_policy ON workspaces
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);
\`\`\`

### Session Setting in Connection Pools

When using connection poolers like PgBouncer or Supabase poolers, set the tenant context in a lightweight transaction wrapper:

\`\`\`typescript
export async function withTenantContext<T>(
  tenantId: string,
  operation: (tx: DatabaseClient) => Promise<T>
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql\`SET LOCAL app.current_tenant_id = \${tenantId}\`);
    return operation(tx);
  });
}
\`\`\`

### Key Benefits Observed at Zavix

- **100% Defense in Depth**: Eliminates human error in reporting, background workers, and ad-hoc GraphQL resolvers.
- **Unified Migrations**: One schema migration applies immediately to all customers without downtime.
- **Zero Query Overhead**: With appropriate indexing on \`(tenant_id, id)\`, the Postgres planner optimizes RLS policies with negligible performance impact.`,
  },
  {
    id: "post-2",
    slug: "modern-fullstack-delivery-typescript-vite-edge",
    title: "Building Resilient Digital Products: The Modern Fullstack Blueprint",
    excerpt:
      "A practical guide to structuring rapid-iteration web applications using React, Vite, typed APIs, and automated quality gates.",
    coverImage:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    author: {
      name: "Zavix Engineering Team",
      role: "Product Engineering",
      avatar:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=256&q=80",
    },
    publishedAt: "2026-03-28T14:30:00.000Z",
    readTime: "5 min read",
    category: "Engineering",
    tags: ["React", "TypeScript", "Performance", "Vite"],
    isFeatured: false,
    status: "published",
    content: `Speed to market and code quality are often seen as opposing forces. In reality, modern tooling allows startup teams and enterprise innovators alike to ship fast without sacrificing architectural integrity.

### 1. End-to-End Type Safety

Type safety across the network boundary eliminates entire categories of runtime bugs:

- **Strict Contracts**: Using Zod or TypeScript schema validation for both incoming requests and client form validation.
- **Auto-generated Clients**: Syncing server API types directly into React Query hooks.

### 2. Optimistic UI Updates & Responsive Feedback

Users judge software by its perceived speed. Implementing optimistic cache mutations with TanStack Query ensures that button clicks and updates appear instantaneous before server confirmation arrives.

### 3. Progressive Enhancement

Design interfaces to fail gracefully. Whether network connectivity dips or an external API experiences transient latency, users should receive clear, actionable states rather than broken screens.`,
  },
  {
    id: "post-3",
    slug: "integrating-autonomous-ai-agents-into-enterprise-apps",
    title: "Integrating Autonomous AI Agents into Enterprise Workflows",
    excerpt:
      "Beyond chatbots: How we architect reliable, tool-enabled AI agents that perform automated work inside real-world business systems.",
    coverImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    author: {
      name: "Boniface Mbogho",
      role: "Lead Systems Architect at Zavix",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    },
    publishedAt: "2026-02-15T11:00:00.000Z",
    readTime: "7 min read",
    category: "AI & Innovation",
    tags: ["Artificial Intelligence", "Automation", "Architecture"],
    isFeatured: false,
    status: "published",
    content: `Generative AI is shifting rapidly from conversational chat bubbles to autonomous background agents that execute structured work.

### Core Architecture Components

To make an agent reliable in an enterprise setting, three layers are mandatory:

1. **Structured Tool Interfaces**: Agents should never execute raw strings or unconstrained shell commands. Expose strict JSON schemas for every system action.
2. **Idempotency & Reversibility**: Any modification (e.g. charging a payment, updating a CRM record, dispatching an email) must be idempotent and log an audit trail.
3. **Human-in-the-Loop Safeguards**: High-impact decisions require confirmation thresholds before triggering irreversible actions.

At Zavix Technologies, we help clients design and implement these agentic pipelines safely.`,
  },
];

function seedIfEmpty() {
  const row = db.prepare("SELECT COUNT(*) AS count FROM blog_posts").get();
  if (row.count > 0) return;

  const insert = db.prepare(`
    INSERT INTO blog_posts (
      id, slug, title, excerpt, content, cover_image,
      author_name, author_role, author_avatar,
      published_at, read_time, category, tags_json, is_featured, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const post of SEED_POSTS) {
    insert.run(
      post.id,
      post.slug,
      post.title,
      post.excerpt,
      post.content,
      post.coverImage,
      post.author.name,
      post.author.role,
      post.author.avatar,
      post.publishedAt,
      post.readTime,
      post.category,
      JSON.stringify(post.tags),
      post.isFeatured ? 1 : 0,
      post.status
    );
  }
}

seedIfEmpty();

function rowToPost(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.cover_image,
    author: {
      name: row.author_name,
      role: row.author_role,
      avatar: row.author_avatar,
    },
    publishedAt: row.published_at,
    updatedAt: row.updated_at || undefined,
    readTime: row.read_time,
    category: row.category,
    tags: JSON.parse(row.tags_json || "[]"),
    isFeatured: Boolean(row.is_featured),
    status: row.status,
  };
}

function rowToInquiry(row) {
  if (!row) return null;
  const rawAttachments = JSON.parse(row.attachments_json || "[]");
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    company: row.company || undefined,
    budget: row.budget,
    projectType: row.project_type,
    message: row.message,
    attachments: rawAttachments.map((a) => ({
      name: a.name,
      size: a.size,
      type: a.type,
      dataUrl: `/api/admin/uploads/${encodeURIComponent(a.storedName)}`,
    })),
    requestCapabilitiesDeck: Boolean(row.request_capabilities_deck),
    createdAt: row.created_at,
    status: row.status,
  };
}

function rowToApplication(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    experience: row.experience || undefined,
    portfolioUrl: row.portfolio_url || undefined,
    resumeName: row.resume_name,
    resumeSize: row.resume_size,
    resumeDataUrl: `/api/admin/uploads/${encodeURIComponent(row.resume_stored_name)}`,
    coverLetter: row.cover_letter || undefined,
    createdAt: row.created_at,
    status: row.status,
  };
}

export const postsRepo = {
  list({ status = "published", category, tag, search } = {}) {
    let rows;
    if (status === "all") {
      rows = db.prepare("SELECT * FROM blog_posts ORDER BY published_at DESC").all();
    } else {
      rows = db
        .prepare("SELECT * FROM blog_posts WHERE status = ? ORDER BY published_at DESC")
        .all(status);
    }

    let posts = rows.map(rowToPost);
    if (category && category !== "All") {
      posts = posts.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (tag) {
      posts = posts.filter((p) => p.tags.some((t) => t.toLowerCase() === tag.toLowerCase()));
    }
    if (search) {
      const q = search.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return posts;
  },

  findBySlug(slug, includeDrafts = false) {
    const row = includeDrafts
      ? db.prepare("SELECT * FROM blog_posts WHERE slug = ?").get(slug)
      : db.prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'").get(slug);
    return rowToPost(row);
  },

  findById(id) {
    const row = db.prepare("SELECT * FROM blog_posts WHERE id = ?").get(id);
    return rowToPost(row);
  },

  create(data) {
    const id = `post-${Date.now()}`;
    const publishedAt = new Date().toISOString();

    let slug = (data.slug || data.title || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    if (!slug) slug = id;

    const existing = db.prepare("SELECT id FROM blog_posts WHERE slug = ?").get(slug);
    if (existing) {
      slug = `${slug}-${Math.floor(Math.random() * 1000)}`;
    }

    const content = data.content || "";
    const readTime =
      data.readTime || `${Math.max(1, Math.ceil(content.split(/\s+/).filter(Boolean).length / 200))} min read`;

    db.prepare(`
      INSERT INTO blog_posts (
        id, slug, title, excerpt, content, cover_image,
        author_name, author_role, author_avatar,
        published_at, read_time, category, tags_json, is_featured, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      slug,
      data.title,
      data.excerpt,
      content,
      data.coverImage || "",
      data.author?.name || "Zavix Engineering Team",
      data.author?.role || "Engineering",
      data.author?.avatar || "",
      publishedAt,
      readTime,
      data.category || "Engineering",
      JSON.stringify(Array.isArray(data.tags) ? data.tags : []),
      data.isFeatured ? 1 : 0,
      data.status === "draft" ? "draft" : "published"
    );

    return this.findById(id);
  },

  update(id, updates) {
    const current = this.findById(id);
    if (!current) return null;

    const merged = {
      ...current,
      ...updates,
      author: {
        ...current.author,
        ...(updates.author || {}),
      },
      updatedAt: new Date().toISOString(),
    };

    db.prepare(`
      UPDATE blog_posts SET
        slug = ?,
        title = ?,
        excerpt = ?,
        content = ?,
        cover_image = ?,
        author_name = ?,
        author_role = ?,
        author_avatar = ?,
        updated_at = ?,
        read_time = ?,
        category = ?,
        tags_json = ?,
        is_featured = ?,
        status = ?
      WHERE id = ?
    `).run(
      merged.slug,
      merged.title,
      merged.excerpt,
      merged.content,
      merged.coverImage || "",
      merged.author.name,
      merged.author.role,
      merged.author.avatar || "",
      merged.updatedAt,
      merged.readTime,
      merged.category,
      JSON.stringify(Array.isArray(merged.tags) ? merged.tags : []),
      merged.isFeatured ? 1 : 0,
      merged.status === "draft" ? "draft" : "published",
      id
    );

    return this.findById(id);
  },

  delete(id) {
    const result = db.prepare("DELETE FROM blog_posts WHERE id = ?").run(id);
    return result.changes > 0;
  },
};

export const inquiriesRepo = {
  list() {
    const rows = db.prepare("SELECT * FROM project_inquiries ORDER BY created_at DESC").all();
    return rows.map(rowToInquiry);
  },

  create(data) {
    const id = `inq-${Date.now()}`;
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO project_inquiries (
        id, name, email, company, budget, project_type, message,
        attachments_json, request_capabilities_deck, created_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')
    `).run(
      id,
      data.name,
      data.email,
      data.company || null,
      data.budget,
      data.projectType,
      data.message,
      JSON.stringify(data.attachments || []),
      data.requestCapabilitiesDeck ? 1 : 0,
      createdAt
    );

    const row = db.prepare("SELECT * FROM project_inquiries WHERE id = ?").get(id);
    return rowToInquiry(row);
  },

  updateStatus(id, status) {
    const allowed = new Set(["new", "contacted", "in_progress", "archived"]);
    if (!allowed.has(status)) return false;
    const res = db.prepare("UPDATE project_inquiries SET status = ? WHERE id = ?").run(status, id);
    return res.changes > 0;
  },

  delete(id) {
    const row = db.prepare("SELECT attachments_json FROM project_inquiries WHERE id = ?").get(id);
    const res = db.prepare("DELETE FROM project_inquiries WHERE id = ?").run(id);
    if (res.changes > 0 && row?.attachments_json) {
      return JSON.parse(row.attachments_json);
    }
    return null;
  },
};

export const applicationsRepo = {
  list() {
    const rows = db.prepare("SELECT * FROM career_applications ORDER BY created_at DESC").all();
    return rows.map(rowToApplication);
  },

  create(data) {
    const id = `app-${Date.now()}`;
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO career_applications (
        id, full_name, email, role, experience, portfolio_url,
        resume_name, resume_size, resume_stored_name, cover_letter, created_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')
    `).run(
      id,
      data.fullName,
      data.email,
      data.role,
      data.experience || null,
      data.portfolioUrl || null,
      data.resumeName,
      data.resumeSize,
      data.resumeStoredName,
      data.coverLetter || null,
      createdAt
    );

    const row = db.prepare("SELECT * FROM career_applications WHERE id = ?").get(id);
    return rowToApplication(row);
  },

  updateStatus(id, status) {
    const allowed = new Set(["new", "reviewed", "interviewing", "archived"]);
    if (!allowed.has(status)) return false;
    const res = db.prepare("UPDATE career_applications SET status = ? WHERE id = ?").run(status, id);
    return res.changes > 0;
  },

  delete(id) {
    const row = db
      .prepare("SELECT resume_stored_name FROM career_applications WHERE id = ?")
      .get(id);
    const res = db.prepare("DELETE FROM career_applications WHERE id = ?").run(id);
    if (res.changes > 0 && row?.resume_stored_name) {
      return row.resume_stored_name;
    }
    return null;
  },
};

function rowToAdminUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at || null,
  };
}

export const adminUsersRepo = {
  count() {
    const row = db.prepare("SELECT COUNT(*) AS count FROM admin_users").get();
    return row.count;
  },

  findByEmail(email) {
    if (!email) return null;
    return db.prepare("SELECT * FROM admin_users WHERE lower(email) = lower(?)").get(email.trim());
  },

  findById(id) {
    const row = db.prepare("SELECT * FROM admin_users WHERE id = ?").get(id);
    return rowToAdminUser(row);
  },

  findRawById(id) {
    return db.prepare("SELECT * FROM admin_users WHERE id = ?").get(id);
  },

  create({ email, name, passwordHash }) {
    const id = `adm-${Date.now()}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO admin_users (id, email, name, role, password_hash, created_at, updated_at)
      VALUES (?, ?, ?, 'admin', ?, ?, ?)
    `).run(id, email.trim().toLowerCase(), name.trim(), passwordHash, now, now);
    return this.findById(id);
  },

  updatePassword(id, passwordHash) {
    const now = new Date().toISOString();
    db.prepare("UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
      passwordHash,
      now,
      id
    );
  },

  recordLogin(id) {
    const now = new Date().toISOString();
    db.prepare("UPDATE admin_users SET last_login_at = ? WHERE id = ?").run(now, id);
  },
};

export const adminSessionsRepo = {
  create({ tokenHash, userId, userAgent, ipAddress, expiresAt }) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO admin_sessions (token_hash, user_id, user_agent, ip_address, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(tokenHash, userId, userAgent || null, ipAddress || null, now, expiresAt);
  },

  findActive(tokenHash) {
    const now = new Date().toISOString();
    return db
      .prepare(`
        SELECT s.*, u.email, u.name, u.role, u.last_login_at
        FROM admin_sessions s
        JOIN admin_users u ON u.id = s.user_id
        WHERE s.token_hash = ?
          AND s.revoked_at IS NULL
          AND s.expires_at > ?
      `)
      .get(tokenHash, now);
  },

  revoke(tokenHash) {
    const now = new Date().toISOString();
    db.prepare("UPDATE admin_sessions SET revoked_at = ? WHERE token_hash = ?").run(now, tokenHash);
  },

  revokeAllForUser(userId, exceptTokenHash = null) {
    const now = new Date().toISOString();
    if (exceptTokenHash) {
      db.prepare(
        "UPDATE admin_sessions SET revoked_at = ? WHERE user_id = ? AND token_hash != ? AND revoked_at IS NULL"
      ).run(now, userId, exceptTokenHash);
    } else {
      db.prepare(
        "UPDATE admin_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL"
      ).run(now, userId);
    }
  },

  pruneExpired() {
    const now = new Date().toISOString();
    db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ? OR revoked_at IS NOT NULL").run(now);
  },
};
