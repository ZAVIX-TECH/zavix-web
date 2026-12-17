import React, { useState, useRef } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, FileText, X, CheckCircle2 } from "lucide-react";
import { inquiryService } from "@/services/inquiryService";
import { formatFileSize, validateUploadFile } from "@/lib/storage";

interface CVApplicationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presetRole?: string;
}

export const CVApplicationModal: React.FC<CVApplicationModalProps> = ({
  open,
  onOpenChange,
  presetRole = ""
}) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(presetRole || "Software Engineer");
  const [experience, setExperience] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Sync preset role when changed
  React.useEffect(() => {
    if (presetRole) setRole(presetRole);
  }, [presetRole]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateUploadFile(file);
    if (!validation.valid) {
      setFileError(validation.error || "Invalid file format.");
      return;
    }

    setSelectedFile(file);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFileError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setFileError("Please attach your CV / Resume (PDF, DOCX).");
      return;
    }

    setLoading(true);
    try {
      await inquiryService.submitCareerApplication(
        {
          fullName,
          email,
          role,
          experience,
          portfolioUrl,
          coverLetter
        },
        selectedFile
      );

      setSubmitted(true);
      toast({
        title: "Application Received!",
        description: "Thank you for sending your CV. Our team will review your profile."
      });

      // Reset form after short delay
      setTimeout(() => {
        setSubmitted(false);
        onOpenChange(false);
        setFullName("");
        setEmail("");
        setExperience("");
        setPortfolioUrl("");
        setCoverLetter("");
        setSelectedFile(null);
      }, 2000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit CV. Please try again.";
      toast({
        title: "Submission failed",
        description: msg,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl font-display font-bold text-foreground">
            {submitted ? "Application Submitted" : "Send Your CV to Zavix"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {submitted
              ? "We've securely received your information."
              : "We're always looking for exceptional engineers, architects, and designers to join our remote-first team."}
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="mx-auto text-emerald-500" size={48} />
            <h4 className="text-sm font-semibold text-foreground">Thank you, {fullName}!</h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
              Your resume has been saved. Our engineering leads will reach out if there is a mutual match.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Full Name *</label>
                <Input
                  required
                  placeholder="e.g. Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Email Address *</label>
                <Input
                  required
                  type="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Role / Specialization *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="Senior Fullstack Engineer">Senior Fullstack Engineer</option>
                  <option value="Backend / Cloud Architect">Backend / Cloud Architect</option>
                  <option value="Frontend / UI Engineer">Frontend / UI Engineer</option>
                  <option value="Mobile Developer (Flutter/React Native)">Mobile Developer</option>
                  <option value="DevOps & Platform Engineer">DevOps & Platform Engineer</option>
                  <option value="Product Designer / UI-UX">Product Designer / UI-UX</option>
                  <option value="General Engineering Inquiry">General Engineering Inquiry</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Years of Experience</label>
                <Input
                  placeholder="e.g. 5+ years"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                LinkedIn / GitHub / Portfolio URL
              </label>
              <Input
                type="url"
                placeholder="https://github.com/yourhandle"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            {/* CV Upload Dropzone */}
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                Upload Resume / CV (PDF or DOCX, max 10MB) *
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />

              {!selectedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-5 text-center cursor-pointer transition-colors bg-secondary/20 hover:bg-secondary/40"
                >
                  <UploadCloud className="mx-auto text-muted-foreground mb-2" size={24} />
                  <p className="text-xs font-medium text-foreground">Click to upload your resume</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">PDF or DOCX up to 10MB</p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <FileText className="text-primary shrink-0" size={18} />
                    <div className="truncate">
                      <p className="text-xs font-medium text-foreground truncate">{selectedFile.name}</p>
                      <p className="text-[10px] text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {fileError && <p className="text-[11px] text-destructive mt-1.5">{fileError}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Brief Note / Highlights</label>
              <Textarea
                rows={3}
                placeholder="Tell us what you love building and your favorite tech stack..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-border">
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
                className="bg-primary text-primary-foreground text-xs h-9 px-5"
              >
                {loading ? "Submitting..." : "Send Application"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CVApplicationModal;
