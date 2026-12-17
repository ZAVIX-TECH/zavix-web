export interface InquiryAttachment {
  name: string;
  size: number;
  type: string;
  dataUrl: string; // Base64 data URL for local storage or remote URL
}

export type InquiryStatus = "new" | "contacted" | "in_progress" | "archived";

export interface ProjectInquiry {
  id: string;
  name: string;
  email: string;
  company?: string;
  budget: string;
  projectType: string;
  message: string;
  attachments: InquiryAttachment[];
  requestCapabilitiesDeck?: boolean;
  createdAt: string;
  status: InquiryStatus;
}

export type ApplicationStatus = "new" | "reviewed" | "interviewing" | "archived";

export interface CareerApplication {
  id: string;
  fullName: string;
  email: string;
  role: string;
  experience?: string;
  portfolioUrl?: string;
  resumeName: string;
  resumeSize: number;
  resumeDataUrl: string;
  coverLetter?: string;
  createdAt: string;
  status: ApplicationStatus;
}
