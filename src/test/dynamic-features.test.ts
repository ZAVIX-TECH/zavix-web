import { describe, it, expect, beforeEach } from "vitest";
import { blogService } from "@/services/blogService";
import { inquiryService } from "@/services/inquiryService";
import { formatFileSize, validateUploadFile } from "@/lib/storage";

describe("Dynamic Site Features", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("File Storage & Validation", () => {
    it("formats file sizes accurately", () => {
      expect(formatFileSize(0)).toBe("0 B");
      expect(formatFileSize(1024)).toBe("1 KB");
      expect(formatFileSize(1024 * 1024 * 2.5)).toBe("2.5 MB");
    });

    it("rejects files exceeding 10MB", () => {
      const largeFile = new File(["a".repeat(100)], "huge.pdf", { type: "application/pdf" });
      Object.defineProperty(largeFile, "size", { value: 11 * 1024 * 1024 });

      const validation = validateUploadFile(largeFile);
      expect(validation.valid).toBe(false);
      expect(validation.error).toContain("exceeds the maximum allowed size");
    });

    it("allows valid PDF files", () => {
      const validPdf = new File(["dummy content"], "resume.pdf", { type: "application/pdf" });
      const validation = validateUploadFile(validPdf);
      expect(validation.valid).toBe(true);
    });
  });

  describe("Blog Service", () => {
    it("returns pre-seeded articles by default", async () => {
      const posts = await blogService.getPosts();
      expect(posts.length).toBeGreaterThan(0);
      expect(posts[0]).toHaveProperty("slug");
      expect(posts[0]).toHaveProperty("title");
    });

    it("finds article by slug", async () => {
      const post = await blogService.getPostBySlug("architecting-multi-tenant-saas-postgres-rls");
      expect(post).not.toBeNull();
      expect(post?.title).toContain("PostgreSQL");
    });

    it("creates a new blog article and generates slug", async () => {
      const newArticle = await blogService.createPost({
        title: "Testing Dynamic Blog System",
        slug: "testing-dynamic-blog-system",
        excerpt: "An overview of testing dynamic capabilities.",
        content: "### Heading\n\nContent details here.",
        category: "Engineering",
        tags: ["Testing", "Vitest"],
        coverImage: "https://example.com/cover.jpg",
        author: {
          name: "Test Author",
          role: "QA Lead",
          avatar: "https://example.com/avatar.jpg"
        },
        readTime: "3 min read",
        status: "published"
      });

      expect(newArticle.id).toBeDefined();
      expect(newArticle.slug).toBe("testing-dynamic-blog-system");

      const found = await blogService.getPostBySlug("testing-dynamic-blog-system");
      expect(found).not.toBeNull();
      expect(found?.title).toBe("Testing Dynamic Blog System");
    });
  });

  describe("Inquiry & CV Application Service", () => {
    it("submits a project inquiry successfully", async () => {
      const inquiry = await inquiryService.submitProjectInquiry({
        name: "Acme Corp Lead",
        email: "lead@acme.com",
        company: "Acme Corp",
        budget: "$15K – $50K",
        projectType: "Web Application",
        message: "We need a full-stack platform built with React and PostgreSQL.",
        requestCapabilitiesDeck: true
      });

      expect(inquiry.id).toBeDefined();
      expect(inquiry.status).toBe("new");

      const list = await inquiryService.getProjectInquiries();
      expect(list.length).toBe(1);
      expect(list[0].email).toBe("lead@acme.com");
    });

    it("updates inquiry status", async () => {
      const inquiry = await inquiryService.submitProjectInquiry({
        name: "John Doe",
        email: "john@example.com",
        budget: "$5K – $15K",
        projectType: "Mobile App",
        message: "Need iOS app."
      });

      await inquiryService.updateInquiryStatus(inquiry.id, "contacted");
      const list = await inquiryService.getProjectInquiries();
      const updated = list.find((i) => i.id === inquiry.id);
      expect(updated?.status).toBe("contacted");
    });
  });
});
