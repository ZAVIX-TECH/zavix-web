import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Share2,
  Copy,
  Check,
  Tag,
  ArrowRight,
  BookOpen
} from "lucide-react";
import PageTransition from "@/components/PageTransition";
import MarkdownRenderer from "@/components/blog/MarkdownRenderer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { blogService } from "@/services/blogService";
import { BlogPost as BlogPostType } from "@/types/blog";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [post, setPost] = useState<BlogPostType | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      setLoading(true);
      const data = await blogService.getPostBySlug(slug);
      setPost(data);
      if (data && typeof document !== "undefined") {
        document.title = `${data.title} — Zavix Technologies`;
      }

      if (data) {
        const all = await blogService.getPosts({ status: "published" });
        const related = all
          .filter((p) => p.id !== data.id && (p.category === data.category || p.tags.some((t) => data.tags.includes(t))))
          .slice(0, 3);
        setRelatedPosts(related);
      }
      setLoading(false);
    }
    load();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      if (typeof document !== "undefined") {
        document.title = "Zavix Technologies — Custom Software & SaaS Development";
      }
    };
  }, [slug]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast({
        title: "Link copied!",
        description: "Article URL copied to your clipboard."
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareTwitter = () => {
    if (!post) return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${post.title} via @zavixtechnologies`);
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank");
  };

  const handleShareLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank");
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="pt-[120px] pb-24 container max-w-3xl text-center">
          <div className="animate-pulse space-y-6">
            <div className="h-6 w-32 bg-muted rounded mx-auto" />
            <div className="h-10 w-3/4 bg-muted rounded mx-auto" />
            <div className="h-64 bg-muted rounded-xl" />
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!post) {
    return (
      <PageTransition>
        <div className="pt-[140px] pb-28 container max-w-md text-center">
          <div className="p-8 rounded-xl bg-card border border-border shadow-card">
            <BookOpen className="mx-auto text-muted-foreground mb-4" size={36} />
            <h1 className="text-xl font-display font-bold text-foreground mb-2">Article Not Found</h1>
            <p className="text-xs text-muted-foreground leading-relaxed mb-6">
              The article you are looking for does not exist or may have been unlisted.
            </p>
            <Button onClick={() => navigate("/blog")} className="w-full">
              <ArrowLeft className="mr-2" size={14} /> Back to Blog
            </Button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="pt-[72px]">
        {/* Article Header */}
        <header className="py-16 lg:py-20 bg-gradient-hero">
          <div className="container max-w-4xl">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-foreground/70 hover:text-primary-foreground mb-6 transition-colors"
            >
              <ArrowLeft size={14} /> Back to Insights
            </Link>

            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <Badge variant="secondary" className="bg-primary/20 text-primary-foreground border-primary/30 text-xs">
                {post.category}
              </Badge>
              <span className="text-primary-foreground/40">•</span>
              <span className="text-xs text-primary-foreground/70 flex items-center gap-1">
                <Clock size={12} /> {post.readTime}
              </span>
              <span className="text-primary-foreground/40">•</span>
              <span className="text-xs text-primary-foreground/70 flex items-center gap-1">
                <Calendar size={12} /> {formatDate(post.publishedAt)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3.5xl lg:text-4xl font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.2] mb-6">
              {post.title}
            </h1>

            <p className="text-primary-foreground/80 text-base sm:text-lg leading-relaxed max-w-3xl font-light mb-8">
              {post.excerpt}
            </p>

            {/* Author card & Social Share */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
              <div className="flex items-center gap-3">
                <img
                  src={post.author.avatar}
                  alt={post.author.name}
                  className="w-11 h-11 rounded-full object-cover border border-white/20"
                />
                <div>
                  <p className="text-sm font-semibold text-primary-foreground">{post.author.name}</p>
                  <p className="text-xs text-primary-foreground/60">{post.author.role}</p>
                </div>
              </div>

              {/* Share actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-primary-foreground/80 hover:text-primary-foreground text-xs transition-colors flex items-center gap-1.5"
                  title="Copy link"
                >
                  {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span className="hidden sm:inline">Copy Link</span>
                </button>
                <button
                  onClick={handleShareTwitter}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-primary-foreground/80 hover:text-primary-foreground text-xs transition-colors"
                  title="Share on X"
                >
                  <Share2 size={14} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Featured Cover Image */}
        {post.coverImage && (
          <div className="container max-w-4xl -mt-6 sm:-mt-10 mb-12">
            <div className="rounded-2xl overflow-hidden shadow-elevated border border-border aspect-[16/9] max-h-[440px] bg-card">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Article Body */}
        <main className="container max-w-3xl pb-16">
          <MarkdownRenderer content={post.content} />

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-border flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground mr-1">Tagged:</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-secondary text-foreground border border-border/50"
                >
                  <Tag size={10} /> {tag}
                </span>
              ))}
            </div>
          )}

          {/* Call to action */}
          <div className="mt-14 p-8 sm:p-10 rounded-2xl bg-gradient-brand text-primary-foreground text-center relative overflow-hidden shadow-card">
            <h3 className="text-xl sm:text-2xl font-display font-bold tracking-tight mb-2">
              Have a product vision to bring to life?
            </h3>
            <p className="text-primary-foreground/80 text-sm max-w-lg mx-auto mb-6 leading-relaxed">
              From architecture to deployment, Zavix Technologies builds world-class custom software and SaaS platforms.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-slate-900 font-semibold text-xs tracking-wide shadow-md hover:bg-white/90 transition-all"
            >
              Start a Project With Us <ArrowRight size={14} />
            </Link>
          </div>
        </main>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="py-16 bg-gradient-surface border-t border-border">
            <div className="container max-w-5xl">
              <h2 className="text-xl font-display font-bold text-foreground mb-8">Related Articles</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.id}
                    to={`/blog/${related.slug}`}
                    className="group rounded-xl bg-card border border-border p-5 hover:border-primary/40 transition-all flex flex-col shadow-card hover:shadow-elevated"
                  >
                    <span className="text-[11px] font-medium text-primary mb-2">{related.category}</span>
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 mb-2">
                      {related.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {related.excerpt}
                    </p>
                    <div className="text-[11px] text-muted-foreground flex items-center justify-between pt-3 border-t border-border/60">
                      <span>{related.readTime}</span>
                      <span className="text-primary group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                        Read <ArrowRight size={12} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </PageTransition>
  );
};

export default BlogPost;
