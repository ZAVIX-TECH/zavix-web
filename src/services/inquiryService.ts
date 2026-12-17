import {
  ProjectInquiry,
  CareerApplication,
  InquiryAttachment,
  InquiryStatus,
  ApplicationStatus,
} from "@/types/inquiry";
import { fileToDataUrl, validateUploadFile } from "@/lib/storage";
import { apiRequest, isTestEnv } from "./apiClient";

const INQUIRIES_KEY = "zavix_project_inquiries";
const APPLICATIONS_KEY = "zavix_career_applications";
const INQUIRY_EVENT = "zavix_inquiries_changed";

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(INQUIRY_EVENT));
  }
}

function loadInquiries(): ProjectInquiry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveInquiries(inquiries: ProjectInquiry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries));
  notifyChange();
}

function loadApplications(): CareerApplication[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(APPLICATIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveApplications(apps: CareerApplication[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(apps));
  notifyChange();
}

export const inquiryService = {
  subscribe(callback: () => void): () => void {
    if (typeof window === "undefined") return () => {};
    window.addEventListener(INQUIRY_EVENT, callback);
    return () => window.removeEventListener(INQUIRY_EVENT, callback);
  },

  async submitProjectInquiry(
    data: Omit<ProjectInquiry, "id" | "createdAt" | "status" | "attachments">,
    files: File[] = []
  ): Promise<ProjectInquiry> {
    for (const file of files) {
      const validation = validateUploadFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }
    }

    if (!isTestEnv) {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("email", data.email);
      if (data.company) formData.append("company", data.company);
      formData.append("budget", data.budget);
      formData.append("projectType", data.projectType);
      formData.append("message", data.message);
      formData.append("requestCapabilitiesDeck", String(Boolean(data.requestCapabilitiesDeck)));
      for (const file of files) {
        formData.append("attachments", file);
      }

      const created = await apiRequest<ProjectInquiry>("/api/inquiries", {
        method: "POST",
        body: formData,
      });
      notifyChange();
      return created;
    }

    const attachments: InquiryAttachment[] = [];
    for (const file of files) {
      const dataUrl = await fileToDataUrl(file);
      attachments.push({ name: file.name, size: file.size, type: file.type, dataUrl });
    }

    const newInquiry: ProjectInquiry = {
      ...data,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "new",
      attachments,
    };

    const inquiries = loadInquiries();
    inquiries.unshift(newInquiry);
    saveInquiries(inquiries);
    return newInquiry;
  },

  async submitCareerApplication(
    data: Omit<CareerApplication, "id" | "createdAt" | "status" | "resumeDataUrl" | "resumeName" | "resumeSize">,
    cvFile: File
  ): Promise<CareerApplication> {
    const validation = validateUploadFile(cvFile);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    if (!isTestEnv) {
      const formData = new FormData();
      formData.append("fullName", data.fullName);
      formData.append("email", data.email);
      formData.append("role", data.role);
      if (data.experience) formData.append("experience", data.experience);
      if (data.portfolioUrl) formData.append("portfolioUrl", data.portfolioUrl);
      if (data.coverLetter) formData.append("coverLetter", data.coverLetter);
      formData.append("resume", cvFile);

      const created = await apiRequest<CareerApplication>("/api/applications", {
        method: "POST",
        body: formData,
      });
      notifyChange();
      return created;
    }

    const resumeDataUrl = await fileToDataUrl(cvFile);
    const newApp: CareerApplication = {
      ...data,
      id: `app-${Date.now()}`,
      resumeName: cvFile.name,
      resumeSize: cvFile.size,
      resumeDataUrl,
      createdAt: new Date().toISOString(),
      status: "new",
    };

    const apps = loadApplications();
    apps.unshift(newApp);
    saveApplications(apps);
    return newApp;
  },

  async getProjectInquiries(): Promise<ProjectInquiry[]> {
    if (!isTestEnv) {
      return apiRequest<ProjectInquiry[]>("/api/admin/inquiries");
    }
    return loadInquiries();
  },

  async getCareerApplications(): Promise<CareerApplication[]> {
    if (!isTestEnv) {
      return apiRequest<CareerApplication[]>("/api/admin/applications");
    }
    return loadApplications();
  },

  async updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
    if (!isTestEnv) {
      await apiRequest(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      notifyChange();
      return;
    }

    const list = loadInquiries();
    const item = list.find((i) => i.id === id);
    if (item) {
      item.status = status;
      saveInquiries(list);
    }
  },

  async updateApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
    if (!isTestEnv) {
      await apiRequest(`/api/admin/applications/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      notifyChange();
      return;
    }

    const list = loadApplications();
    const item = list.find((a) => a.id === id);
    if (item) {
      item.status = status;
      saveApplications(list);
    }
  },

  async deleteInquiry(id: string): Promise<void> {
    if (!isTestEnv) {
      await apiRequest(`/api/admin/inquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
      notifyChange();
      return;
    }
    saveInquiries(loadInquiries().filter((i) => i.id !== id));
  },

  async deleteApplication(id: string): Promise<void> {
    if (!isTestEnv) {
      await apiRequest(`/api/admin/applications/${encodeURIComponent(id)}`, { method: "DELETE" });
      notifyChange();
      return;
    }
    saveApplications(loadApplications().filter((a) => a.id !== id));
  },
};
