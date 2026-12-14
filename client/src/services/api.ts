import axios from 'axios';
import {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
  Prospect,
  ProspectInput,
  DashboardStats,
  ActivityItem,
  ProspectResearch,
  KnowledgeItem,
  KnowledgeItemInput,
  Proposal,
  GenerateProposalInput,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      // Only redirect if not already on login or register
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ==========================================
// Auth Endpoints
// ==========================================
export const login = async (data: LoginPayload): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', data);
  return response.data;
};

export const register = async (data: RegisterPayload): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/register', data);
  return response.data;
};

export const getMe = async (): Promise<User> => {
  const response = await api.get<{ user: User }>('/auth/me');
  return response.data.user;
};

// ==========================================
// Prospect Endpoints
// ==========================================
export const getProspects = async (): Promise<Prospect[]> => {
  const response = await api.get<{ prospects: Prospect[] }>('/prospects');
  return response.data.prospects;
};

export const getProspectById = async (id: number): Promise<Prospect> => {
  const response = await api.get<{ prospect: Prospect }>(`/prospects/${id}`);
  return response.data.prospect;
};

export const createProspect = async (data: ProspectInput): Promise<Prospect> => {
  const response = await api.post<{ prospect: Prospect }>('/prospects', data);
  return response.data.prospect;
};

export const updateProspect = async (id: number, data: Partial<ProspectInput>): Promise<Prospect> => {
  const response = await api.put<{ prospect: Prospect }>(`/prospects/${id}`, data);
  return response.data.prospect;
};

export const deleteProspect = async (id: number): Promise<void> => {
  await api.delete(`/prospects/${id}`);
};

// ==========================================
// Dashboard Endpoints
// ==========================================
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>('/dashboard/stats');
  return response.data;
};

export const getRecentActivity = async (): Promise<ActivityItem[]> => {
  // Activity is included in /stats; this is a compatibility wrapper
  const stats = await getDashboardStats();
  return stats.recentActivity || [];
};

// ==========================================
// Research Endpoints (Stage 2)
// ==========================================
export const runResearch = async (prospectId: number): Promise<ProspectResearch> => {
  const response = await api.post<{ research: ProspectResearch }>(`/research/${prospectId}`);
  return response.data.research;
};

export const getResearch = async (prospectId: number): Promise<ProspectResearch | null> => {
  try {
    const response = await api.get<{ research: ProspectResearch }>(`/research/${prospectId}`);
    return response.data.research;
  } catch {
    return null;
  }
};

// ==========================================
// Knowledge Base Endpoints (Stage 2)
// ==========================================
export const getKnowledgeItems = async (category?: string, search?: string): Promise<KnowledgeItem[]> => {
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (search) params.append('search', search);
  const response = await api.get<{ items: KnowledgeItem[] }>(`/knowledge?${params.toString()}`);
  return response.data.items;
};

export const createKnowledgeItem = async (data: KnowledgeItemInput): Promise<KnowledgeItem> => {
  const response = await api.post<{ item: KnowledgeItem }>('/knowledge', data);
  return response.data.item;
};

export const updateKnowledgeItem = async (id: number, data: Partial<KnowledgeItemInput>): Promise<KnowledgeItem> => {
  const response = await api.put<{ item: KnowledgeItem }>(`/knowledge/${id}`, data);
  return response.data.item;
};

export const deleteKnowledgeItem = async (id: number): Promise<void> => {
  await api.delete(`/knowledge/${id}`);
};

// ==========================================
// Proposal Endpoints (Stage 2)
// ==========================================
export const generateProposal = async (data: GenerateProposalInput): Promise<Proposal> => {
  const response = await api.post<{ proposal: Proposal }>('/proposals/generate', data);
  return response.data.proposal;
};

export const getProposals = async (): Promise<Proposal[]> => {
  const response = await api.get<{ proposals: Proposal[] }>('/proposals');
  return response.data.proposals;
};

export const getProposalById = async (id: number): Promise<Proposal> => {
  const response = await api.get<{ proposal: Proposal }>(`/proposals/${id}`);
  return response.data.proposal;
};

export const updateProposal = async (id: number, data: Partial<Proposal>): Promise<Proposal> => {
  const response = await api.put<{ proposal: Proposal }>(`/proposals/${id}`, data);
  return response.data.proposal;
};

export const deleteProposal = async (id: number): Promise<void> => {
  await api.delete(`/proposals/${id}`);
};

export const regenerateSection = async (id: number, sectionName: string): Promise<{ section: string }> => {
  const response = await api.post<{ section: string }>(`/proposals/${id}/regenerate-section`, { sectionName });
  return response.data;
};

export const downloadProposalPDF = async (id: number, title: string): Promise<void> => {
  const response = await api.get(`/proposals/${id}/pdf`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  const safeTitle = title.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-').substring(0, 60);
  link.setAttribute('download', `proposal-${safeTitle}-${id}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
