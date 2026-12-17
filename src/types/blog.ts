export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
}

export type BlogStatus = "draft" | "published";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // Markdown formatted
  coverImage: string;
  author: BlogAuthor;
  publishedAt: string;
  updatedAt?: string;
  readTime: string;
  category: string;
  tags: string[];
  isFeatured?: boolean;
  status: BlogStatus;
}

export interface BlogFilterOptions {
  search?: string;
  category?: string;
  tag?: string;
  status?: BlogStatus | "all";
}
