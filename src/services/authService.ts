import { apiRequest } from "./apiClient";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt: string | null;
}

export interface AdminSessionState {
  authenticated: boolean;
  user: AdminUser | null;
}

export const authService = {
  async getSession(): Promise<AdminSessionState> {
    try {
      return await apiRequest<AdminSessionState>("/api/admin/session");
    } catch {
      return { authenticated: false, user: null };
    }
  },

  async login(email: string, password: string): Promise<AdminSessionState> {
    return apiRequest<AdminSessionState>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async logout(): Promise<void> {
    await apiRequest<{ authenticated: boolean }>("/api/admin/logout", {
      method: "POST",
    });
  },

  async logoutAll(): Promise<void> {
    await apiRequest<{ authenticated: boolean }>("/api/admin/logout-all", {
      method: "POST",
    });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiRequest<{ updated: boolean }>("/api/admin/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};
