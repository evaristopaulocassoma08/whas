/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CompanyConfig {
  name: string;
  category: string;
  phone: string;
  address: string;
  logo: string;
  sector: string;
  whatsappNumber: string;
}

export interface Product {
  id: string;
  name: string;
  price: number; // in KZ / AOA
  description: string;
  category: string;
  image: string;
  stock: number;
}

export interface Service {
  id: string;
  name: string;
  price: number; // in KZ / AOA
  duration: number; // in minutes
  availability: string; // e.g. "Segunda a Sexta, 08h-18h"
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export interface TrainingConfig {
  companyDescription: string;
  businessHours: string;
  deliveryPolicy: string;
  faqs: FAQ[];
  humanBypassKeywords: string; // comma-separated
  botTone?: 'professional' | 'friendly' | 'concise' | 'persuasive';
  systemDirectives?: string; // custom rules or directives
  knowledgeDocs?: Array<{ id: string; title: string; content: string }>;
  ibanDetails?: string; // payment training configurations
  qualificationQuestions?: string; // lead qualifiers
  customGreeting?: string; // greeting trigger config
  competitorGuidelines?: string; // guidelines for competitor mention
}

export interface WhatsAppConnection {
  status: 'disconnected' | 'connecting' | 'connected';
  phoneNumber: string;
  deviceName: string;
  qrCodeUrl: string;
  connectedAt?: string;
  isAiResponderActive?: boolean;
  responderMode?: 'ai' | 'n8n' | 'human'; // Selected router mechanism (n8n, Gemini AI, or Manual Kanban)
}

export interface Message {
  id: string;
  sender: 'client' | 'ai' | 'human';
  content: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  tags: string[];
  notes: string;
  messages: Message[];
  stage: 'lead' | 'negotiation' | 'customer' | 'conversion';
  lastContactAt: string;
  dealValue?: number; // Estimated deal value in AOA/KZ
}

export interface Invoice {
  id: string;
  companyName: string;
  planName: string;
  amount: number;
  paymentMethod: 'unitel_money' | 'afrimoney' | 'transfer';
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  proofName?: string;
  referenceCode?: string;
}

export interface PlatformStats {
  totalMessagesSent: number;
  totalClientsServed: number;
  aiAccuracy: number; // percentage
  activeCompanies: number;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error' | 'info';
}

export interface UserSession {
  email: string;
  role: 'admin' | 'company';
  companyId: string;
  plan: 'free' | 'basic' | 'professional' | 'enterprise';
  isActive: boolean;
}

export interface FlowNode {
  id: string;
  type: string;
  title: string;
  content: string;
  iconColor: string;
  bgColor: string;
  borderColor: string;
  x: number;
  y: number;
  nextStepId?: string; // n8n style routing link
}

export interface AppState {
  company: CompanyConfig;
  products: Product[];
  services: Service[];
  training: TrainingConfig;
  connection: WhatsAppConnection;
  clients: Client[];
  invoices: Invoice[];
  logs: ActivityLog[];
  session: UserSession;
  workflow?: FlowNode[]; // n8n style saved flowchart nodes
}
