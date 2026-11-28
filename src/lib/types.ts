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
  hostEmail?: string;
  escalated: boolean;
  createdAt: string;
}

export interface FirmSettings {
  firmName: string;
  domain: string;
  firmEmail: string;
  billingEmail: string;
  calendarHostEmail: string; // e.g. omogracie@gmail.com
  videoMeetingUrl: string; // Reusable Google Meet or Whereby URL (auto-room fallback if blank)
  location: string;
  officeHours: string;
  timezone: string;
  availableDays: string; // comma-separated JS day numbers e.g. "1,2,3,4,5" (Mon-Fri)
  dayStartHour: string; // "09:00"
  dayEndHour: string; // "17:00"
  slotDurationMin: string; // "30" | "45" | "60"
  blockedDates: string; // comma-separated YYYY-MM-DD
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
