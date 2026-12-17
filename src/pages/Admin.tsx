import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Download,
  FileText,
  Mail,
  Building,
  DollarSign,
  Briefcase,
  Layers,
  LogOut,
  Calendar,
  Eye,
  EyeOff,
  CheckCircle,
  Clock,
  KeyRound,
  UserCheck
} from "lucide-react";
import PageTransition from "@/components/PageTransition";
import ZavixLogo from "@/components/ZavixLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import BlogEditorModal from "@/components/admin/BlogEditorModal";
import { blogService } from "@/services/blogService";
import { inquiryService } from "@/services/inquiryService";
import { authService, AdminUser } from "@/services/authService";
import { BlogPost } from "@/types/blog";
import { ProjectInquiry, CareerApplication, InquiryStatus, ApplicationStatus } from "@/types/inquiry";
import { formatFileSize } from "@/lib/storage";

const Admin = () => {
  const { toast } = useToast();

  // Auth State
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Login Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Data State
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [inquiries, setInquiries] = useState<ProjectInquiry[]>([]);
  const [applications, setApplications] = useState<CareerApplication[]>([]);

  // Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    authService
      .getSession()
      .then((state) => {
        setIsAuthenticated(state.authenticated);
        setCurrentUser(state.user);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const loadAllData = async () => {
    try {
      const [allPosts, allInquiries, allApplications] = await Promise.all([
        blogService.getAllAdminPosts(),
        inquiryService.getProjectInquiries(),
        inquiryService.getCareerApplications(),
      ]);
      setPosts(allPosts);
      setInquiries(allInquiries);
      setApplications(allApplications);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load admin data.";
      if (msg.toLowerCase().includes("unauthorized")) {
        setIsAuthenticated(false);
        setCurrentUser(null);
      } else {
        toast({ title: "Error loading data", description: msg, variant: "destructive" });
      }
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
      const unsubBlog = blogService.subscribe(loadAllData);
      const unsubInq = inquiryService.subscribe(loadAllData);
      return () => {
        unsubBlog();
        unsubInq();
      };
    }
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSubmittingAuth(true);
    try {
      const state = await authService.login(email, password);
      setIsAuthenticated(state.authenticated);
      setCurrentUser(state.user);
      setPassword("");
      toast({
        title: "Signed in",
        description: `Welcome back, ${state.user?.name || "Admin"}.`,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setPassword("");
  };

  const handleLogoutAll = async () => {
    if (!confirm("Sign out of all active devices and sessions?")) return;
    await authService.logoutAll();
    setIsAuthenticated(false);
    setCurrentUser(null);
    toast({ title: "Signed out everywhere", description: "All active admin sessions were revoked." });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    setPasswordSaving(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      toast({
        title: "Password updated",
        description: "Your password was changed and other sessions were signed out.",
      });
    } catch (err) {
      toast({
        title: "Could not update password",
        description: err instanceof Error ? err.message : "Please check your current password.",
        variant: "destructive",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  // Blog Handlers
  const handleOpenCreatePost = () => {
    setEditingPost(null);
    setIsEditorOpen(true);
  };

  const handleOpenEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setIsEditorOpen(true);
  };

  const handleSavePost = async (postData: Omit<BlogPost, "id" | "publishedAt">) => {
    if (editingPost) {
      await blogService.updatePost(editingPost.id, postData);
      toast({ title: "Article updated successfully" });
    } else {
      await blogService.createPost(postData);
      toast({ title: "Article published successfully" });
    }
    await loadAllData();
  };

  const handleDeletePost = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      await blogService.deletePost(id);
      toast({ title: "Article deleted" });
      await loadAllData();
    }
  };

  const handleToggleStatus = async (post: BlogPost) => {
    const nextStatus = post.status === "published" ? "draft" : "published";
    await blogService.updatePost(post.id, { status: nextStatus });
    toast({
      title: `Article ${nextStatus === "published" ? "published" : "moved to drafts"}`
    });
    await loadAllData();
  };

  // Inquiry Handlers
  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    await inquiryService.updateInquiryStatus(id, status);
    toast({ title: `Inquiry status changed to ${status}` });
    await loadAllData();
  };

  const handleDeleteInquiry = async (id: string) => {
    if (confirm("Delete this inquiry record?")) {
      await inquiryService.deleteInquiry(id);
      toast({ title: "Inquiry deleted" });
      await loadAllData();
    }
  };

  // Application Handlers
  const handleUpdateAppStatus = async (id: string, status: ApplicationStatus) => {
    await inquiryService.updateApplicationStatus(id, status);
    toast({ title: `Application status updated to ${status}` });
    await loadAllData();
  };

  const handleDeleteApp = async (id: string) => {
    if (confirm("Delete this job application record?")) {
      await inquiryService.deleteApplication(id);
      toast({ title: "Application deleted" });
      await loadAllData();
    }
  };

  const downloadAttachment = (dataUrl: string, filename: string) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (checkingAuth) {
    return (
      <PageTransition>
        <div className="pt-[160px] pb-24 container max-w-sm text-center text-xs text-muted-foreground">
          Verifying admin session...
        </div>
      </PageTransition>
    );
  }

  // Login Gate (single owner admin — no public signup)
  if (!isAuthenticated) {
    return (
      <PageTransition>
        <div className="pt-[130px] pb-24 container max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-2xl bg-card border border-border shadow-elevated"
          >
            <div className="flex flex-col items-center text-center mb-6">
              <ZavixLogo markOnly className="w-12 h-12 mb-3" />
              <h1 className="text-xl font-display font-bold text-foreground">Zavix Admin Portal</h1>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed max-w-xs">
                Restricted to the Zavix Technologies administrator. Sign in with your email and password.
              </p>
            </div>

            {authError && (
              <div className="p-3 mb-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Email Address</label>
                <Input
                  type="email"
                  placeholder="admin@zavixtechnologies.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 text-xs"
                  autoComplete="email"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Password</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 text-xs pr-9"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <Button type="submit" disabled={submittingAuth} className="w-full text-xs h-10 font-medium">
                {submittingAuth ? "Signing in..." : "Sign In to Dashboard"}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-border text-center">
              <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">
                &larr; Return to main site
              </Link>
            </div>
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="pt-[72px] min-h-screen bg-background">
        {/* Header Bar */}
        <section className="py-8 bg-card border-b border-border">
          <div className="container">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck size={18} className="text-primary" />
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                    Control Center
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">
                  Zavix Management Portal
                </h1>
                {currentUser && (
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                    <UserCheck size={13} /> {currentUser.name} ({currentUser.email})
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/blog"
                  target="_blank"
                  className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 bg-secondary px-3 py-1.5 rounded-lg border border-border transition-colors"
                >
                  <Eye size={13} /> View Live Blog
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="text-xs h-8 gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <LogOut size={13} /> Sign Out
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-secondary/40 border border-border">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Articles Published
                </p>
                <p className="text-xl sm:text-2xl font-bold font-display text-foreground mt-1">
                  {posts.filter((p) => p.status === "published").length}
                  <span className="text-xs font-normal text-muted-foreground ml-1.5">
                    ({posts.length} total)
                  </span>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-secondary/40 border border-border">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Project Leads
                </p>
                <p className="text-xl sm:text-2xl font-bold font-display text-foreground mt-1">
                  {inquiries.length}
                  <span className="text-xs font-normal text-emerald-500 ml-1.5">
                    {inquiries.filter((i) => i.status === "new").length} new
                  </span>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-secondary/40 border border-border">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  Applicant CVs
                </p>
                <p className="text-xl sm:text-2xl font-bold font-display text-foreground mt-1">
                  {applications.length}
                  <span className="text-xs font-normal text-primary ml-1.5">candidates</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Content Tabs */}
        <section className="py-10">
          <div className="container">
            <Tabs defaultValue="blogs" className="w-full">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-6">
                <TabsList className="bg-secondary/60">
                  <TabsTrigger value="blogs" className="text-xs px-3.5 gap-1.5">
                    <FileText size={13} /> Technical Articles ({posts.length})
                  </TabsTrigger>
                  <TabsTrigger value="inquiries" className="text-xs px-3.5 gap-1.5">
                    <Layers size={13} /> Project Inquiries ({inquiries.length})
                  </TabsTrigger>
                  <TabsTrigger value="careers" className="text-xs px-3.5 gap-1.5">
                    <Briefcase size={13} /> Candidate Resumes ({applications.length})
                  </TabsTrigger>
                  <TabsTrigger value="security" className="text-xs px-3.5 gap-1.5">
                    <KeyRound size={13} /> Security
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="blogs" className="mt-0">
                  <Button
                    size="sm"
                    onClick={handleOpenCreatePost}
                    className="text-xs h-8 gap-1.5 bg-primary text-primary-foreground"
                  >
                    <Plus size={14} /> New Article
                  </Button>
                </TabsContent>
              </div>

              {/* TAB 1: BLOGS */}
              <TabsContent value="blogs" className="mt-0">
                {posts.length === 0 ? (
                  <div className="p-12 text-center rounded-xl bg-card border border-border">
                    <p className="text-sm font-semibold text-foreground mb-1">No articles in repository</p>
                    <p className="text-xs text-muted-foreground mb-4">Create your first blog post to share insights.</p>
                    <Button size="sm" onClick={handleOpenCreatePost} className="text-xs">
                      <Plus size={13} className="mr-1" /> Create Article
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {posts.map((post) => (
                      <div
                        key={post.id}
                        className="p-5 rounded-xl bg-card border border-border shadow-card hover:border-primary/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 overflow-hidden">
                          <img
                            src={post.coverImage}
                            alt=""
                            className="w-16 h-16 rounded-lg object-cover shrink-0 border border-border hidden sm:block"
                          />
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={post.status === "published" ? "default" : "secondary"}
                                className="text-[10px] uppercase font-semibold"
                              >
                                {post.status}
                              </Badge>
                              {post.isFeatured && (
                                <Badge variant="outline" className="text-[10px] text-amber-500 border-amber-500/30">
                                  Featured
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">{post.category}</span>
                              <span className="text-muted-foreground/40">•</span>
                              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                <Clock size={11} /> {post.readTime}
                              </span>
                            </div>

                            <h3 className="text-sm font-semibold text-foreground leading-snug">
                              {post.title}
                            </h3>

                            <p className="text-xs text-muted-foreground font-mono truncate max-w-md">
                              /blog/{post.slug}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                          {post.status === "published" && (
                            <Link
                              to={`/blog/${post.slug}`}
                              target="_blank"
                              className="p-2 rounded-lg bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground text-xs"
                              title="Preview Live"
                            >
                              <ExternalLink size={14} />
                            </Link>
                          )}

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleStatus(post)}
                            className="text-xs h-8"
                          >
                            {post.status === "published" ? "Unpublish" : "Publish"}
                          </Button>

                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenEditPost(post)}
                            className="text-xs h-8 gap-1"
                          >
                            <Edit size={13} /> Edit
                          </Button>

                          <button
                            onClick={() => handleDeletePost(post.id, post.title)}
                            className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* TAB 2: INQUIRIES */}
              <TabsContent value="inquiries" className="mt-0">
                {inquiries.length === 0 ? (
                  <div className="p-12 text-center rounded-xl bg-card border border-border">
                    <p className="text-sm font-semibold text-foreground mb-1">No project inquiries yet</p>
                    <p className="text-xs text-muted-foreground">
                      Client inquiries submitted via the &ldquo;Start a Project&rdquo; page will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-6 rounded-xl bg-card border border-border shadow-card space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-semibold text-primary">{inq.id}</span>
                              <Badge
                                variant={inq.status === "new" ? "default" : "secondary"}
                                className="text-[10px] uppercase font-semibold"
                              >
                                {inq.status}
                              </Badge>
                              {inq.requestCapabilitiesDeck && (
                                <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/30">
                                  Deck Requested
                                </Badge>
                              )}
                            </div>
                            <h3 className="text-base font-semibold text-foreground">{inq.name}</h3>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-0.5">
                              <span className="flex items-center gap-1">
                                <Mail size={12} /> {inq.email}
                              </span>
                              {inq.company && (
                                <span className="flex items-center gap-1">
                                  <Building size={12} /> {inq.company}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar size={12} /> {new Date(inq.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                            >
                              <option value="new">New Lead</option>
                              <option value="contacted">Contacted</option>
                              <option value="in_progress">In Discussion</option>
                              <option value="archived">Archived</option>
                            </select>

                            <button
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                              title="Delete inquiry"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Project Details */}
                        <div className="grid sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-lg bg-secondary/30 border border-border/50">
                            <span className="text-muted-foreground flex items-center gap-1 mb-1 font-medium">
                              <DollarSign size={13} /> Budget Range:
                            </span>
                            <span className="font-semibold text-foreground">{inq.budget}</span>
                          </div>
                          <div className="p-3 rounded-lg bg-secondary/30 border border-border/50">
                            <span className="text-muted-foreground flex items-center gap-1 mb-1 font-medium">
                              <Briefcase size={13} /> Project Category:
                            </span>
                            <span className="font-semibold text-foreground">{inq.projectType}</span>
                          </div>
                        </div>

                        {/* Message */}
                        <div>
                          <p className="text-xs font-medium text-foreground mb-1.5">Project Scope / Message:</p>
                          <div className="p-3.5 rounded-lg bg-secondary/20 border border-border text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed">
                            {inq.message}
                          </div>
                        </div>

                        {/* Attachments / CVs */}
                        {inq.attachments && inq.attachments.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-foreground mb-2">Attached Documents / Specs:</p>
                            <div className="flex flex-wrap gap-2">
                              {inq.attachments.map((att, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => downloadAttachment(att.dataUrl, att.name)}
                                  className="inline-flex items-center gap-2 p-2 rounded-lg bg-secondary/60 hover:bg-secondary border border-border text-xs text-foreground transition-colors group"
                                  title="Download attached file"
                                >
                                  <FileText size={14} className="text-primary" />
                                  <span className="max-w-[200px] truncate">{att.name}</span>
                                  <span className="text-[10px] text-muted-foreground">({formatFileSize(att.size)})</span>
                                  <Download size={13} className="text-muted-foreground group-hover:text-primary ml-1" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* TAB 3: CANDIDATE RESUMES */}
              <TabsContent value="careers" className="mt-0">
                {applications.length === 0 ? (
                  <div className="p-12 text-center rounded-xl bg-card border border-border">
                    <p className="text-sm font-semibold text-foreground mb-1">No candidate resumes yet</p>
                    <p className="text-xs text-muted-foreground">
                      CVs submitted through the Careers page &ldquo;Send Your CV&rdquo; modal will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        className="p-6 rounded-xl bg-card border border-border shadow-card space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-semibold text-primary">{app.id}</span>
                              <Badge
                                variant={app.status === "new" ? "default" : "secondary"}
                                className="text-[10px] uppercase font-semibold"
                              >
                                {app.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground font-medium">{app.role}</span>
                            </div>
                            <h3 className="text-base font-semibold text-foreground">{app.fullName}</h3>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-0.5">
                              <span className="flex items-center gap-1">
                                <Mail size={12} /> {app.email}
                              </span>
                              {app.experience && (
                                <span className="flex items-center gap-1">
                                  <Briefcase size={12} /> {app.experience}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar size={12} /> {new Date(app.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={app.status}
                              onChange={(e) => handleUpdateAppStatus(app.id, e.target.value as ApplicationStatus)}
                              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                            >
                              <option value="new">New Candidate</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="interviewing">Interviewing</option>
                              <option value="archived">Archived</option>
                            </select>

                            <button
                              onClick={() => handleDeleteApp(app.id)}
                              className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                              title="Delete application"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {app.portfolioUrl && (
                          <div className="text-xs">
                            <span className="text-muted-foreground mr-1.5">Portfolio / Profile:</span>
                            <a
                              href={app.portfolioUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline inline-flex items-center gap-1"
                            >
                              {app.portfolioUrl} <ExternalLink size={11} />
                            </a>
                          </div>
                        )}

                        {app.coverLetter && (
                          <div>
                            <p className="text-xs font-medium text-foreground mb-1">Candidate Note:</p>
                            <p className="p-3 rounded-lg bg-secondary/30 border border-border text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed">
                              {app.coverLetter}
                            </p>
                          </div>
                        )}

                        {/* Resume Download Action */}
                        <div className="pt-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => downloadAttachment(app.resumeDataUrl, app.resumeName)}
                            className="text-xs h-9 gap-2 border border-border"
                          >
                            <FileText size={15} className="text-primary" />
                            <span>Download {app.resumeName}</span>
                            <span className="text-[11px] text-muted-foreground">
                              ({formatFileSize(app.resumeSize)})
                            </span>
                            <Download size={14} className="ml-1" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* TAB 4: SECURITY */}
              <TabsContent value="security" className="mt-0">
                <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
                  <div className="p-6 rounded-xl bg-card border border-border shadow-card">
                    <h3 className="text-sm font-display font-semibold text-foreground mb-1">Change Password</h3>
                    <p className="text-xs text-muted-foreground mb-5">
                      Updating your password automatically signs out all other active sessions.
                    </p>
                    <form onSubmit={handleChangePassword} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-medium text-foreground mb-1">Current Password</label>
                        <Input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="h-9 text-xs"
                          autoComplete="current-password"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-foreground mb-1">New Password</label>
                        <Input
                          type="password"
                          placeholder="10+ chars, upper, lower, number"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="h-9 text-xs"
                          autoComplete="new-password"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-foreground mb-1">Confirm New Password</label>
                        <Input
                          type="password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          className="h-9 text-xs"
                          autoComplete="new-password"
                          required
                        />
                      </div>
                      <Button type="submit" size="sm" disabled={passwordSaving} className="text-xs h-9">
                        {passwordSaving ? "Updating..." : "Update Password"}
                      </Button>
                    </form>
                  </div>

                  <div className="p-6 rounded-xl bg-card border border-border shadow-card flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-display font-semibold text-foreground mb-1">Session Management</h3>
                      <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                        Your session uses an HttpOnly, server-revocable token stored hashed in SQLite.
                      </p>
                      {currentUser && (
                        <div className="p-3.5 rounded-lg bg-secondary/40 border border-border text-xs space-y-1.5">
                          <p><span className="text-muted-foreground">Account:</span> {currentUser.name}</p>
                          <p><span className="text-muted-foreground">Email:</span> {currentUser.email}</p>
                          {currentUser.lastLoginAt && (
                            <p>
                              <span className="text-muted-foreground">Last Sign-In:</span>{" "}
                              {new Date(currentUser.lastLoginAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="pt-5 mt-5 border-t border-border">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleLogoutAll}
                        className="text-xs h-9 gap-1.5"
                      >
                        <LogOut size={13} /> Sign Out All Devices
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Blog Editor Modal */}
        <BlogEditorModal
          open={isEditorOpen}
          onOpenChange={setIsEditorOpen}
          post={editingPost}
          onSave={handleSavePost}
        />
      </div>
    </PageTransition>
  );
};

export default Admin;
