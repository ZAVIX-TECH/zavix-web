import { useState, useRef } from "react";
import {
  ArrowRight,
  Mail,
  MapPin,
  Clock,
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  Download,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import { inquiryService } from "@/services/inquiryService";
import { validateUploadFile, formatFileSize } from "@/lib/storage";

const Contact = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("$15K – $50K");
  const [projectType, setProjectType] = useState("Web Application");
  const [message, setMessage] = useState("");
  const [requestDeck, setRequestDeck] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError("");
    const newFiles = Array.from(e.target.files || []);
    if (!newFiles.length) return;

    for (const f of newFiles) {
      const val = validateUploadFile(f);
      if (!val.valid) {
        setFileError(val.error || "Invalid file format.");
        return;
      }
    }

    setFiles((prev) => [...prev, ...newFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const inquiry = await inquiryService.submitProjectInquiry(
        {
          name: fullName,
          email,
          company,
          budget,
          projectType,
          message,
          requestCapabilitiesDeck: requestDeck
        },
        files
      );

      setSubmittedId(inquiry.id);
      toast({
        title: "Project inquiry received!",
        description: "We've logged your request and will follow up within 24 hours."
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error submitting inquiry.";
      toast({
        title: "Submission failed",
        description: msg,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDeck = () => {
    // Generate sample capabilities deck summary text
    const text = `ZAVIX TECHNOLOGIES — COMPANY PROFILE & CAPABILITIES DECK\n
Website: https://zavixtechnologies.com\nEmail: hello@zavixtechnologies.com | Support: support@zavixtechnologies.com\nLocation: Nairobi, Kenya (Global Delivery)\n
Core Competencies:
- Full-Stack Web & SaaS Application Engineering (React, TypeScript, Node, Postgres, Next.js)
- Cloud Infrastructure, DevOps & Architecture (AWS, GCP, Kubernetes, CI/CD)
- Mobile Application Development (Flutter, iOS, Android)
- Enterprise AI Workflows & Tool-Enabled Agents
- High-Performance APIs, Microservices & Data Engineering\n
Thank you for your interest in partnering with Zavix Technologies!`;

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Zavix_Technologies_Capabilities_Deck.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleResetForm = () => {
    setSubmittedId(null);
    setFullName("");
    setEmail("");
    setCompany("");
    setMessage("");
    setFiles([]);
    setFileError("");
  };

  return (
    <PageTransition>
      <div className="pt-[72px]">
        {/* Header */}
        <section className="py-20 lg:py-24 bg-gradient-hero">
          <div className="container">
            <h1 className="text-[2rem] sm:text-[2.75rem] font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.1]">
              Start a Project
            </h1>
            <p className="mt-5 text-primary-foreground/60 text-[15px] max-w-lg leading-[1.75] font-light">
              Tell us about your project or technical vision. We&apos;ll review your requirements and respond within 24 hours with an actionable architectural roadmap.
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-20 lg:py-24">
          <div className="container">
            <div className="grid lg:grid-cols-5 gap-14 lg:gap-16">
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-3"
              >
                {submittedId ? (
                  <div className="p-8 sm:p-10 rounded-2xl bg-card border border-border shadow-card text-center space-y-6">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                      <CheckCircle2 size={32} />
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-display font-bold text-foreground">
                        Project Brief Submitted!
                      </h3>
                      <p className="text-xs text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
                        Thank you, <strong className="text-foreground">{fullName}</strong>. Your request has been logged under reference{" "}
                        <code className="text-primary font-mono font-medium">{submittedId}</code>. Our senior engineering leads are reviewing your specifications.
                      </p>
                    </div>

                    {requestDeck && (
                      <div className="p-5 rounded-xl bg-secondary/50 border border-border text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                            <Check size={14} className="text-emerald-500" /> Zavix Capabilities Deck
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Download our company technical overview and team background.
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleDownloadDeck}
                          className="text-xs gap-1.5 shrink-0"
                        >
                          <Download size={13} /> Download Deck
                        </Button>
                      </div>
                    )}

                    <div className="pt-4 border-t border-border flex justify-center">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleResetForm}
                        className="text-xs"
                      >
                        Submit Another Inquiry
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[13px] font-medium text-foreground mb-2 tracking-wide">
                          Full Name *
                        </label>
                        <Input
                          required
                          placeholder="John Doe"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="h-11"
                        />
                      </div>
                      <div>
                        <label className="block text-[13px] font-medium text-foreground mb-2 tracking-wide">
                          Email *
                        </label>
                        <Input
                          required
                          type="email"
                          placeholder="john@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-11"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[13px] font-medium text-foreground mb-2 tracking-wide">
                          Company / Organization
                        </label>
                        <Input
                          placeholder="Company name"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          className="h-11"
                        />
                      </div>
                      <div>
                        <label className="block text-[13px] font-medium text-foreground mb-2 tracking-wide">
                          Budget Range
                        </label>
                        <select
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          className="w-full h-11 rounded-lg border border-input bg-background px-3.5 text-[13.5px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          <option value="$5K – $15K">$5K – $15K</option>
                          <option value="$15K – $50K">$15K – $50K</option>
                          <option value="$50K – $150K">$50K – $150K</option>
                          <option value="$150K+">$150K+</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-foreground mb-2 tracking-wide">
                        Project Type
                      </label>
                      <select
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full h-11 rounded-lg border border-input bg-background px-3.5 text-[13.5px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="Web Application">Web Application</option>
                        <option value="Mobile App (iOS / Android)">Mobile App (iOS / Android)</option>
                        <option value="SaaS Platform">SaaS Platform</option>
                        <option value="AI / Automation Solution">AI / Automation Solution</option>
                        <option value="API & Cloud Infrastructure">API & Cloud Infrastructure</option>
                        <option value="Technical Consulting & Audit">Technical Consulting & Audit</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-foreground mb-2 tracking-wide">
                        Tell Us About Your Project *
                      </label>
                      <Textarea
                        required
                        rows={5}
                        placeholder="Describe your product vision, target timeline, key integrations, and technical challenges..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="text-[13.5px]"
                      />
                    </div>

                    {/* File Attachment / CV Upload Section */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-[13px] font-medium text-foreground tracking-wide">
                          Attach Project Brief, RFP, or Specs (Optional)
                        </label>
                        <span className="text-[11px] text-muted-foreground">PDF, DOCX up to 10MB</span>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-4 sm:p-5 text-center cursor-pointer transition-colors bg-secondary/20 hover:bg-secondary/40"
                      >
                        <UploadCloud className="mx-auto text-muted-foreground mb-1.5" size={24} />
                        <p className="text-xs font-medium text-foreground">Click to upload files or documents</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Attach RFP, requirements doc, or architecture sketch
                        </p>
                      </div>

                      {fileError && <p className="text-xs text-destructive mt-1.5">{fileError}</p>}

                      {files.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {files.map((file, idx) => (
                            <div
                              key={`${file.name}-${idx}`}
                              className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/50 border border-border"
                            >
                              <div className="flex items-center gap-2 overflow-hidden">
                                <FileText className="text-primary shrink-0" size={16} />
                                <span className="text-xs font-medium text-foreground truncate max-w-[220px] sm:max-w-xs">
                                  {file.name}
                                </span>
                                <span className="text-[10px] text-muted-foreground">({formatFileSize(file.size)})</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFile(idx)}
                                className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Capability Deck Option */}
                    <div className="flex items-center space-x-3 p-4 rounded-xl bg-secondary/30 border border-border/60">
                      <Checkbox
                        id="capabilities-deck"
                        checked={requestDeck}
                        onCheckedChange={(checked) => setRequestDeck(!!checked)}
                      />
                      <label
                        htmlFor="capabilities-deck"
                        className="text-xs text-foreground cursor-pointer select-none leading-relaxed"
                      >
                        Send me the <strong>Zavix Company Profile & Capabilities Deck</strong> with my inquiry confirmation.
                      </label>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="bg-gradient-accent text-accent-foreground font-medium text-[14px] tracking-wide px-8 h-12 hover:opacity-90 transition-opacity rounded-lg w-full sm:w-auto"
                    >
                      {loading ? (
                        "Submitting Inquiry..."
                      ) : (
                        <>
                          Send Message <ArrowRight className="ml-2.5" size={16} />
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </motion.div>

              {/* Sidebar Info */}
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-2 space-y-10"
              >
                {[
                  { icon: Mail, title: "General Inquiries", detail: "hello@zavixtechnologies.com", href: "mailto:hello@zavixtechnologies.com" },
                  { icon: Mail, title: "Client Support", detail: "support@zavixtechnologies.com", href: "mailto:support@zavixtechnologies.com" },
                  { icon: MapPin, title: "Location", detail: "Nairobi, Kenya — serving clients worldwide" },
                  { icon: Clock, title: "Response Time", detail: "Within 24 hours on business days" }
                ].map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="pt-0.5 text-foreground shrink-0">
                      <item.icon size={22} strokeWidth={1.65} />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-[14.5px] text-foreground tracking-[-0.01em]">
                        {item.title}
                      </h3>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-[13px] text-muted-foreground hover:text-primary transition-colors mt-1 leading-[1.6] inline-block"
                        >
                          {item.detail}
                        </a>
                      ) : (
                        <p className="text-[13px] text-muted-foreground mt-1 leading-[1.6]">{item.detail}</p>
                      )}
                    </div>
                  </div>
                ))}

                <div className="p-6 rounded-xl bg-card border border-border shadow-card">
                  <h4 className="font-display font-semibold text-sm text-foreground mb-2">
                    Looking to Join Zavix?
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                    If you are an engineer or designer looking to submit your CV for open roles, check our careers portal.
                  </p>
                  <a
                    href="/careers"
                    className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:underline"
                  >
                    View Careers & Submit CV <ArrowRight size={13} />
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default Contact;
