import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Calendar, Clock, ArrowRight, Tag, BookOpen, ShieldCheck } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { blogService } from "@/services/blogService";
import { BlogPost } from "@/types/blog";

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categories, setCategories] = useState<string[]>(["All"]);

  const refreshData = async () => {
    try {
      const allPosts = await blogService.getPosts({ status: "published" });
      setPosts(allPosts);
      setCategories(blogService.getCategories(allPosts));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const unsubscribe = blogService.subscribe(refreshData);
    return () => unsubscribe();
  }, []);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" ||
        post.category.toLowerCase() === selectedCategory.toLowerCase();

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q)) ||
        post.author.name.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, search]);

  const featuredPost = useMemo(() => {
    return posts.find((p) => p.isFeatured) || posts[0];
  }, [posts]);

  const regularPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.id !== featuredPost.id);
  }, [filteredPosts, featuredPost]);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch {
      return iso;
    }
  };

  return (
    <PageTransition>
      <div className="pt-[72px]">
        {/* Hero Section */}
        <section className="py-20 lg:py-24 bg-gradient-hero relative overflow-hidden">
          <div className="container relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary-foreground border border-primary/30 mb-4">
                  <BookOpen size={13} /> Engineering Journal
                </span>
                <h1 className="text-[2rem] sm:text-[2.75rem] font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.1]">
                  Blog & Technical Insights
                </h1>
                <p className="mt-4 text-primary-foreground/70 text-[15px] max-w-xl leading-[1.75] font-light">
                  Architectural deep dives, engineering blueprints, cloud systems, and lessons from building scalable software.
                </p>
              </div>

              <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-xs text-primary-foreground/60 hover:text-primary-foreground bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-lg border border-white/10 transition-colors w-fit"
                title="Manage blog posts & client inquiries"
              >
                <ShieldCheck size={14} /> Team Portal
              </Link>
            </div>
          </div>
        </section>

        {/* Filters & Search */}
        <section className="py-8 border-b border-border bg-card/40 backdrop-blur-sm sticky top-[72px] z-20">
          <div className="container">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all whitespace-nowrap ${
                      selectedCategory === cat
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-72">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles, tags..."
                  className="pl-9 h-10 text-xs bg-background/80"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Articles Section */}
        <section className="py-16 lg:py-20">
          <div className="container">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="rounded-xl bg-card border border-border overflow-hidden animate-pulse">
                    <div className="aspect-[16/9] bg-muted" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-24 bg-muted rounded" />
                      <div className="h-5 w-4/5 bg-muted rounded" />
                      <div className="h-3 w-full bg-muted rounded" />
                      <div className="h-3 w-2/3 bg-muted rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-16 px-8 rounded-xl bg-card border border-border shadow-card text-center max-w-lg mx-auto"
              >
                <BookOpen className="mx-auto text-muted-foreground mb-4" size={32} />
                <p className="font-display font-semibold text-base text-foreground mb-2">No posts published yet</p>
                <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                  Check back soon or head to the team portal to draft the first technical article.
                </p>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-xs font-medium rounded-lg"
                >
                  Create First Post <ArrowRight size={14} />
                </Link>
              </motion.div>
            ) : filteredPosts.length === 0 ? (
              <div className="py-16 text-center max-w-md mx-auto">
                <p className="text-base font-semibold text-foreground mb-2">No matches found</p>
                <p className="text-xs text-muted-foreground mb-4">
                  We couldn't find any articles matching &ldquo;{search}&rdquo;. Try another search term or reset category filter.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                  }}
                  className="text-xs text-primary font-medium hover:underline"
                >
                  Clear search and filters
                </button>
              </div>
            ) : (
              <div className="space-y-12">
                {/* Featured Post Card (only shown when not searching and on "All" tab) */}
                {selectedCategory === "All" && !search && featuredPost && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="group"
                  >
                    <Link
                      to={`/blog/${featuredPost.slug}`}
                      className="grid lg:grid-cols-12 gap-8 items-center rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/40 transition-all p-6 sm:p-8 shadow-card hover:shadow-elevated"
                    >
                      <div className="lg:col-span-7 space-y-4">
                        <div className="flex items-center gap-2.5">
                          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[11px] font-medium">
                            Featured Post
                          </Badge>
                          <span className="text-xs text-muted-foreground">{featuredPost.category}</span>
                          <span className="text-muted-foreground/40">•</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock size={12} /> {featuredPost.readTime}
                          </span>
                        </div>

                        <h2 className="text-xl sm:text-2xl lg:text-3xl font-display font-bold text-foreground group-hover:text-primary transition-colors tracking-tight leading-snug">
                          {featuredPost.title}
                        </h2>

                        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                          {featuredPost.excerpt}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-border/60">
                          <div className="flex items-center gap-3">
                            <img
                              src={featuredPost.author.avatar}
                              alt={featuredPost.author.name}
                              className="w-9 h-9 rounded-full object-cover border border-border"
                            />
                            <div>
                              <p className="text-xs font-semibold text-foreground">{featuredPost.author.name}</p>
                              <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                <Calendar size={11} /> {formatDate(featuredPost.publishedAt)}
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex items-center text-xs font-medium text-primary gap-1 group-hover:translate-x-1 transition-transform">
                            Read Article <ArrowRight size={14} />
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-5 h-64 lg:h-72 rounded-xl overflow-hidden relative">
                        <img
                          src={featuredPost.coverImage}
                          alt={featuredPost.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    </Link>
                  </motion.div>
                )}

                {/* Article Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {(selectedCategory === "All" && !search ? regularPosts : filteredPosts).map((post, idx) => (
                    <motion.article
                      key={post.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      className="group flex flex-col rounded-xl bg-card border border-border overflow-hidden hover:border-primary/40 transition-all shadow-card hover:shadow-elevated"
                    >
                      <Link to={`/blog/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-medium bg-background/80 backdrop-blur-md text-foreground border border-border/40">
                          {post.category}
                        </span>
                      </Link>

                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {post.readTime}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar size={11} /> {formatDate(post.publishedAt)}
                          </span>
                        </div>

                        <Link to={`/blog/${post.slug}`}>
                          <h3 className="text-base sm:text-lg font-display font-semibold text-foreground group-hover:text-primary transition-colors tracking-tight leading-snug mb-2.5">
                            {post.title}
                          </h3>
                        </Link>

                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
                          {post.excerpt}
                        </p>

                        {/* Tags */}
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-5">
                            {post.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-secondary text-muted-foreground"
                              >
                                <Tag size={9} /> {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="pt-4 border-t border-border/50 flex items-center justify-between mt-auto">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={post.author.avatar}
                              alt={post.author.name}
                              className="w-7 h-7 rounded-full object-cover border border-border"
                            />
                            <span className="text-xs font-medium text-foreground">{post.author.name}</span>
                          </div>

                          <Link
                            to={`/blog/${post.slug}`}
                            className="text-xs font-medium text-primary inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                          >
                            Read <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default Blog;
