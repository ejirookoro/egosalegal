export type PriorityLevel = "HIGH" | "MEDIUM" | "LOW";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Consultation Scheduled"
  | "Closed";

export interface IntakeData {
  clientName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  opposingParty?: string;
  state?: string;
  matterType?: string;
  summary?: string;
  urgency?: string;
  representationNeeded?: string;
  existingAttorney?: string;
  businessOrPersonal?: string;
  desiredOutcome?: string;
  preferredContactMethod?: string;
  preferredConsultationTime?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  escalated?: boolean;
  escalationTriggers?: string[];
  readyToForward?: boolean;
}

export interface LeadRecord {
  id: string;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  forwardedAt?: string;
  forwarded: boolean;
  consultationClicked?: boolean;
  status: LeadStatus;
  priority: PriorityLevel;
  escalated: boolean;
  escalationReasons: string[];
  intake: IntakeData;
  messages: ChatMessage[];
  notes?: string;
  isSample?: boolean;
}

export interface FirmSettings {
  firmName: string;
  domain: string;
  bookingUrl: string;
  firmEmail: string;
  billingEmail: string;
  location: string;
  officeHours: string;
}

export interface ChatApiResponse {
  reply: string;
  provider: string;
  mode: "education" | "intake" | "escalation";
  piiRedacted?: boolean;
  escalated: boolean;
  escalationReasons: string[];
  priority: PriorityLevel;
  intake: IntakeData;
  readyToForward: boolean;
  suggestBooking: boolean;
  leadId: string;
}
