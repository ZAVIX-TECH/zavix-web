import { BlogPost, BlogFilterOptions } from "@/types/blog";
import { apiRequest, isTestEnv } from "./apiClient";

const STORAGE_KEY = "zavix_blog_posts";
const EVENT_NAME = "zavix_blogs_changed";

const SEED_POSTS: BlogPost[] = [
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
    content: `Multi-tenancy is one of the foundational design choices when building modern SaaS platforms.`,
  },
];

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}

function loadPostsFromStorage(): BlogPost[] {
  if (typeof window === "undefined") return SEED_POSTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_POSTS));
      return SEED_POSTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_POSTS));
      return SEED_POSTS;
    }
    return parsed;
  } catch {
    return SEED_POSTS;
  }
}

function savePostsToStorage(posts: BlogPost[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  notifyChange();
}

export const blogService = {
  subscribe(callback: () => void): () => void {
    if (typeof window === "undefined") return () => {};
    window.addEventListener(EVENT_NAME, callback);
    return () => window.removeEventListener(EVENT_NAME, callback);
  },

  async getPosts(options?: BlogFilterOptions): Promise<BlogPost[]> {
    if (!isTestEnv) {
      const params = new URLSearchParams();
      if (options?.category && options.category !== "All") params.set("category", options.category);
      if (options?.tag) params.set("tag", options.tag);
      if (options?.search) params.set("search", options.search);
      const qs = params.toString();
      return apiRequest<BlogPost[]>(`/api/posts${qs ? `?${qs}` : ""}`);
    }

    const posts = loadPostsFromStorage();
    let filtered = [...posts];
    if (options?.status && options.status !== "all") {
      filtered = filtered.filter((p) => p.status === options.status);
    } else if (!options?.status) {
      filtered = filtered.filter((p) => p.status === "published");
    }
    if (options?.category && options.category !== "All") {
      filtered = filtered.filter((p) => p.category.toLowerCase() === options.category?.toLowerCase());
    }
    if (options?.tag) {
      filtered = filtered.filter((p) => p.tags.some((t) => t.toLowerCase() === options.tag?.toLowerCase()));
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return filtered;
  },

  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    if (!isTestEnv) {
      try {
        return await apiRequest<BlogPost>(`/api/posts/${encodeURIComponent(slug)}`);
      } catch {
        return null;
      }
    }
    const posts = loadPostsFromStorage();
    return posts.find((p) => p.slug === slug) || null;
  },

  async getAllAdminPosts(): Promise<BlogPost[]> {
    if (!isTestEnv) {
      return apiRequest<BlogPost[]>("/api/admin/posts");
    }
    return loadPostsFromStorage().sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  },

  async createPost(newPostData: Omit<BlogPost, "id" | "publishedAt">): Promise<BlogPost> {
    if (!isTestEnv) {
      const created = await apiRequest<BlogPost>("/api/admin/posts", {
        method: "POST",
        body: JSON.stringify(newPostData),
      });
      notifyChange();
      return created;
    }

    const posts = loadPostsFromStorage();
    const id = `post-${Date.now()}`;
    const publishedAt = new Date().toISOString();
    let slug = newPostData.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    if (!slug) slug = `post-${Date.now()}`;
    if (posts.some((p) => p.slug === slug)) {
      slug = `${slug}-${Math.floor(Math.random() * 1000)}`;
    }
    const created: BlogPost = {
      ...newPostData,
      id,
      slug,
      publishedAt,
      readTime:
        newPostData.readTime ||
        `${Math.max(1, Math.ceil(newPostData.content.split(/\s+/).length / 200))} min read`,
    };
    posts.unshift(created);
    savePostsToStorage(posts);
    return created;
  },

  async updatePost(id: string, updates: Partial<BlogPost>): Promise<BlogPost> {
    if (!isTestEnv) {
      const updated = await apiRequest<BlogPost>(`/api/admin/posts/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
      notifyChange();
      return updated;
    }

    const posts = loadPostsFromStorage();
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) throw new Error(`Blog post with id "${id}" not found.`);
    const updated: BlogPost = {
      ...posts[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    posts[index] = updated;
    savePostsToStorage(posts);
    return updated;
  },

  async deletePost(id: string): Promise<boolean> {
    if (!isTestEnv) {
      await apiRequest(`/api/admin/posts/${encodeURIComponent(id)}`, { method: "DELETE" });
      notifyChange();
      return true;
    }

    const posts = loadPostsFromStorage();
    const filtered = posts.filter((p) => p.id !== id);
    if (filtered.length === posts.length) return false;
    savePostsToStorage(filtered);
    return true;
  },

  getCategories(posts?: BlogPost[]): string[] {
    const source = posts ?? (isTestEnv ? loadPostsFromStorage() : []);
    const set = new Set<string>();
    source.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All", ...Array.from(set)];
  },

  getTags(posts?: BlogPost[]): string[] {
    const source = posts ?? (isTestEnv ? loadPostsFromStorage() : []);
    const set = new Set<string>();
    source.forEach((p) => {
      p.tags.forEach((t) => set.add(t));
    });
    return Array.from(set);
  },
};
