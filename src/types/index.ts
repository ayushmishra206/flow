/**
 * Core domain types for Flow Sales Copilot
 */

export interface Contact {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  title?: string;
  company?: string;
  phone?: string;
  avatarUrl?: string;
  source: 'auto-detected' | 'manual';
  createdAt: Date;
  updatedAt: Date;
  lastContactedAt?: Date;
  userId: string; // Owner of this contact
}

export interface Deal {
  id: string;
  title: string;
  contactId: string;
  stage: DealStage;
  value?: number;
  currency?: string;
  probability?: number;
  expectedCloseDate?: Date;
  nextStep?: NextStep;
  tags?: string[];
  notes?: string;
  threadId?: string; // Gmail thread ID
  createdAt: Date;
  updatedAt: Date;
  closedAt?: Date;
  userId: string; // Owner of this deal
}

export type DealStage = 'new' | 'contacted' | 'demo' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost';

export interface NextStep {
  action: 'reply' | 'schedule-meeting' | 'follow-up' | 'send-proposal' | 'custom';
  description?: string;
  dueDate?: Date;
  completed: boolean;
  completedAt?: Date;
}

export interface EmailActivity {
  id: string;
  dealId?: string;
  contactId: string;
  threadId: string;
  messageId: string;
  subject: string;
  snippet: string;
  from: string;
  to: string[];
  cc?: string[];
  timestamp: Date;
  direction: 'inbound' | 'outbound';
  hasAttachments: boolean;
  opened?: boolean;
  openedAt?: Date;
  linkClicked?: boolean;
  linkClickedAt?: Date;
  userId: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject?: string;
  body: string;
  category?: 'intro' | 'follow-up' | 'demo' | 'proposal' | 'custom';
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

export interface Pipeline {
  id: string;
  name: string;
  stages: DealStage[];
  isDefault: boolean;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  planType: 'free' | 'pro' | 'boost';
  stripeCustomerId?: string;
  createdAt: Date;
  lastLoginAt: Date;
  settings: UserSettings;
}

export interface UserSettings {
  emailTracking: boolean;
  autoContactDetection: boolean;
  nudgeAfterDays: number;
  timezone: string;
  gmailSyncEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface Task {
  id: string;
  dealId?: string;
  contactId?: string;
  type: 'email' | 'call' | 'meeting' | 'follow-up' | 'custom';
  title: string;
  description?: string;
  dueDate: Date;
  completed: boolean;
  completedAt?: Date;
  priority: 'low' | 'medium' | 'high';
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Gmail-specific types
export interface GmailThread {
  id: string;
  snippet: string;
  historyId: string;
  messages: GmailMessage[];
}

export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
    body?: { data?: string };
    parts?: Array<{ mimeType: string; body?: { data?: string } }>;
  };
  internalDate: string;
}

// UI State types
export interface InboxUIState {
  selectedDealId?: string;
  selectedContactId?: string;
  isPipelineVisible: boolean;
  isContactPanelVisible: boolean;
  activeView: 'inbox' | 'pipeline' | 'today';
}
