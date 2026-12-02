export type PriorityLevel = "HIGH" | "MEDIUM" | "LOW";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Consultation Scheduled"
  | "Closed";

export type AppointmentStatus =
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type DocumentOrderStatus =
  | "Generated"
  | "Attorney Review Requested"
  | "Completed";

export type EngagementStatus =
  | "Accepted — Pending Conflict Check"
  | "Conflict Cleared — Engagement Sent"
  | "Retained"
  | "Declined";

export interface EngagementCommitmentRecord {
  id: string;
  createdAt: string;
  trackId: string;
  scenarioId: string;
  serviceTitle: string;
  billingBasis: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  businessName: string;
  opposingParty: string;
  state: string;
  matterSummary: string;
  baseFee: number;
  rushRequested: boolean;
  rushSurcharge: number;
  selfServeCreditApplied: number;
  creditedOrderId?: string;
  agreedFee: number;
  deliverables: string;
  turnaroundAndRevisions: string;
  electronicSignature: string;
  status: EngagementStatus;
  accessToken?: string;
}

export type UserRole = "client" | "attorney" | "admin" | "global_admin";

export interface PortalUserRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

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

export interface AppointmentRecord {
  id: string;
  leadId?: string;
  dateIso: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24h)
  endTime: string; // HH:MM (24h)
  timezone: string;
  status: AppointmentStatus;
  clientName: string;
  email: string;
  phone: string;
  state?: string;
  matterType: string;
  opposingParty?: string;
  notes?: string;
  meetingUrl?: string;
  escalated: boolean;
  createdAt: string;
}

export interface DocumentOrderRecord {
  id: string;
  createdAt: string;
  serviceId: string;
  serviceName: string;
  category: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  addOns: string[];
  membershipPlan: "none" | "monthly" | "annual";
  basePrice: number;
  totalPrice: number;
  status: DocumentOrderStatus;
  inputs: Record<string, string>;
  documentTitle: string;
  documentBody: string;
  accessToken?: string;
}

export interface FirmSettings {
  firmName: string;
  domain: string;
  firmEmail: string;
  billingEmail: string;
  videoMeetingUrl: string;
  location: string;
  officeHours: string;
  timezone: string;
  availableDays: string;
  dayStartHour: string;
  dayEndHour: string;
  slotDurationMin: string;
  blockedDates: string;
  // Server-side / Attorney-only model slot overrides (never returned to public visitors)
  docgenModelTier1?: string;
  docgenModelTier2?: string;
  docgenModelTier3?: string;
  docgenCustomApiUrl?: string;
}

export interface ChatApiResponse {
  reply: string;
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
