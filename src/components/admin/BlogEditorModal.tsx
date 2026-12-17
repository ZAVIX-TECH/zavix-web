import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import MarkdownRenderer from "@/components/blog/MarkdownRenderer";
import { BlogPost } from "@/types/blog";
import { Eye, Edit3, Image as ImageIcon } from "lucide-react";

interface BlogEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post?: BlogPost | null;
  onSave: (postData: Omit<BlogPost, "id" | "publishedAt">) => Promise<void>;
}

export const BlogEditorModal: React.FC<BlogEditorModalProps> = ({
  open,
  onOpenChange,
  post,
  onSave
}) => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Architecture");
  const [tagsInput, setTagsInput] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [authorName, setAuthorName] = useState("Boniface Mbogho");
  const [authorRole, setAuthorRole] = useState("Lead Systems Architect at Zavix");
  const [authorAvatar, setAuthorAvatar] = useState(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80"
  );
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (post) {
      setTitle(post.title);
      setSlug(post.slug);
      setExcerpt(post.excerpt);
      setContent(post.content);
      setCategory(post.category);
      setTagsInput(post.tags.join(", "));
      setCoverImage(post.coverImage);
      setAuthorName(post.author.name);
      setAuthorRole(post.author.role);
      setAuthorAvatar(post.author.avatar);
      setIsFeatured(!!post.isFeatured);
      setStatus(post.status);
    } else {
      // Default new post template
      setTitle("");
      setSlug("");
      setExcerpt("");
      setContent(`### Overview\n\nWrite your technical article here in Markdown format.\n\n### Architectural Details\n\nExplain key decisions and code snippets.\n\n\`\`\`typescript\n// Code example\nfunction build() {\n  return "Zavix Tech";\n}\n\`\`\``);
      setCategory("Architecture");
      setTagsInput("Cloud, Engineering, Architecture");
      setCoverImage(
        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80"
      );
      setAuthorName("Boniface Mbogho");
      setAuthorRole("Lead Systems Architect at Zavix");
      setIsFeatured(false);
      setStatus("published");
    }
    setError("");
  }, [post, open]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!post) {
      // Auto-generate slug for new posts
      const genSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setSlug(genSlug);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Article title is required.");
      return;
    }
    if (!content.trim()) {
      setError("Article content cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const readTime = `${Math.max(1, Math.ceil(content.split(/\s+/).length / 200))} min read`;

      await onSave({
        title,
        slug: slug.trim() || `post-${Date.now()}`,
        excerpt: excerpt.trim() || title,
        content,
        category,
        tags,
        coverImage:
          coverImage.trim() ||
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
        author: {
          name: authorName,
          role: authorRole,
          avatar: authorAvatar
        },
        readTime,
        isFeatured,
        status
      });

      onOpenChange(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl bg-card border-border max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-display font-bold text-foreground">
            {post ? "Edit Article" : "Write Technical Article"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Publish technical deep dives, system design writeups, and company updates to the Zavix journal.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Article Title *</label>
              <Input
                required
                value={title}
                onChange={handleTitleChange}
                placeholder="e.g. Scaling Multi-Tenant Database Architecture"
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">URL Slug *</label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="scaling-multi-tenant-database"
                className="h-9 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="Architecture">Architecture</option>
                <option value="Engineering">Engineering</option>
                <option value="AI & Innovation">AI & Innovation</option>
                <option value="DevOps & Cloud">DevOps & Cloud</option>
                <option value="Mobile Development">Mobile Development</option>
                <option value="Product Strategy">Product Strategy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Tags (comma separated)</label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Postgres, SaaS, Security"
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Publication Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "published" | "draft")}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Short Summary / Excerpt *</label>
            <Textarea
              required
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief 1-2 sentence overview of the article for social preview and cards..."
              className="text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
              <ImageIcon size={13} /> Cover Image URL
            </label>
            <Input
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="h-9 text-xs"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Author Name</label>
              <Input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Author Role</label>
              <Input
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 py-1">
            <Checkbox
              id="isFeatured"
              checked={isFeatured}
              onCheckedChange={(checked) => setIsFeatured(!!checked)}
            />
            <label htmlFor="isFeatured" className="text-xs text-foreground font-medium cursor-pointer">
              Mark as Featured Article (Highlight prominently on Blog index)
            </label>
          </div>

          {/* Markdown Content Editor with Live Preview */}
          <div className="pt-2">
            <Tabs defaultValue="write" className="w-full">
              <div className="flex items-center justify-between pb-2">
                <label className="text-xs font-semibold text-foreground">Article Body (Markdown)</label>
                <TabsList className="h-8">
                  <TabsTrigger value="write" className="text-xs px-2.5 h-7 gap-1">
                    <Edit3 size={12} /> Edit
                  </TabsTrigger>
                  <TabsTrigger value="preview" className="text-xs px-2.5 h-7 gap-1">
                    <Eye size={12} /> Live Preview
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="write" className="mt-0">
                <Textarea
                  required
                  rows={14}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your article in Markdown. Supports headings, bold, code blocks, lists, links..."
                  className="font-mono text-xs leading-relaxed"
                />
              </TabsContent>

              <TabsContent value="preview" className="mt-0">
                <div className="p-4 rounded-xl border border-border bg-card min-h-[300px] max-h-[420px] overflow-y-auto">
                  <MarkdownRenderer content={content} />
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading}
              className="bg-primary text-primary-foreground text-xs h-9 px-6"
            >
              {loading ? "Saving..." : post ? "Update Article" : "Publish Article"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BlogEditorModal;
