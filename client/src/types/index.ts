export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface Prospect {
  id: number;
  user_id: number;
  company_name: string;
  website_url: string;
  website?: string; // alias
  industry: string;
  contact_person: string;
  contact_name?: string; // alias
  contact_email: string;
  company_description?: string;
  notes?: string;
  status?: string;
  created_at: string;
  updated_at: string;
}

export interface ProspectInput {
  company_name: string;
  website_url: string;
  website?: string;
  industry: string;
  contact_person: string;
  contact_name?: string;
  contact_email: string;
  company_description?: string;
  notes?: string;
  status?: string;
}

export interface DashboardStats {
  totalProspects: number;
  totalProposals: number;
  draftProposals: number;
  completedProposals: number;
  recentProspects: Prospect[];
  recentProposals: Array<{
    id: number;
    title: string;
    status: string;
    created_at: string;
    updated_at: string;
    prospect_name: string;
  }>;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string | number;
  type?: 'prospect' | 'proposal';
  action: string;
  action_text?: string;
  details?: string;
  timestamp?: string;
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// Stage 2 New Interfaces
export interface ProspectResearch {
  id: number;
  user_id: number;
  prospect_id: number;
  source_url: string;
  raw_content: string;
  company_overview: string;
  products_services: string;
  industry_info: string;
  key_details: string;
  research_date: string;
  status: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeItem {
  id: number;
  user_id: number;
  title: string;
  content: string;
  category: string;
  tags?: string;
  is_approved: boolean;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeItemInput {
  title: string;
  content: string;
  category?: string;
  tags?: string;
  is_approved?: boolean;
}

export interface ProposalSections {
  proposalTitle: string;
  executiveSummary: string;
  clientUnderstanding: string;
  proposedSolution: string;
  servicesAndDeliverables: string;
  implementationApproach: string;
  expectedBenefits: string;
  conclusion: string;
}

export interface Proposal {
  id: number;
  user_id: number;
  prospect_id: number;
  title: string;
  content: string;
  sections: ProposalSections;
  company_info: string;
  services_offered: string;
  objectives: string;
  special_requirements: string;
  status: string;
  prospect_name?: string;
  created_at: string;
  updated_at: string;
}

export interface GenerateProposalInput {
  prospect_id: number;
  title: string;
  company_info: string;
  services_offered: string;
  objectives: string;
  special_requirements?: string;
}
