import fs from "fs";
import path from "path";
import {
  AppointmentRecord,
  AppointmentStatus,
  ChatMessage,
  FirmSettings,
  IntakeData,
  LeadRecord,
  LeadStatus,
  PriorityLevel,
} from "./types";

interface SqliteStatement {
  run: (...params: unknown[]) => { changes: number; lastInsertRowid: number | bigint };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
  close: () => void;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "egosa_legal.db");

let dbInstance: SqliteDatabase | null = null;

function loadSqliteConstructor(): new (filename: string) => SqliteDatabase {
  // Load Node.js built-in native SQLite module (Node 22.5+ / Node 24+)
  const sqliteMod = eval("require")("node:sqlite") as {
    DatabaseSync: new (filename: string) => SqliteDatabase;
  };
  return sqliteMod.DatabaseSync;
}

function getDb(): SqliteDatabase {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const DatabaseSync = loadSqliteConstructor();
  const db = new DatabaseSync(DB_PATH);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      session_id TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      forwarded_at TEXT,
      forwarded INTEGER NOT NULL DEFAULT 0,
      consultation_clicked INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'New',
      priority TEXT NOT NULL DEFAULT 'LOW',
      escalated INTEGER NOT NULL DEFAULT 0,
      escalation_reasons TEXT NOT NULL DEFAULT '[]',
      client_name TEXT,
      email TEXT,
      phone TEXT,
      business_name TEXT,
      opposing_party TEXT,
      state TEXT,
      matter_type TEXT,
      summary TEXT,
      urgency TEXT,
      representation_needed TEXT,
      existing_attorney TEXT,
      business_or_personal TEXT,
      desired_outcome TEXT,
      preferred_contact_method TEXT,
      preferred_consultation_time TEXT,
      notes TEXT,
      is_sample INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_leads_priority
      ON leads(priority, escalated, updated_at DESC);

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      seq INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      escalated INTEGER NOT NULL DEFAULT 0,
      escalation_triggers TEXT NOT NULL DEFAULT '[]',
      ready_to_forward INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_messages_lead_id
      ON messages(lead_id, seq ASC);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      lead_id TEXT REFERENCES leads(id) ON DELETE SET NULL,
      date_iso TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'America/Chicago',
      status TEXT NOT NULL DEFAULT 'Confirmed',
      client_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      state TEXT,
      matter_type TEXT NOT NULL,
      opposing_party TEXT,
      notes TEXT,
      escalated INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_appointment
      ON appointments(date_iso, start_time)
      WHERE status != 'Cancelled';

    CREATE INDEX IF NOT EXISTS idx_appointments_date
      ON appointments(date_iso ASC, start_time ASC);
  `);

  // Safe migration for existing databases created before opposing_party was added
  try {
    db.exec("ALTER TABLE leads ADD COLUMN opposing_party TEXT;");
  } catch {
    // Column already exists
  }

  dbInstance = db;
  seedInitialDataIfNeeded(db);
  return db;
}

function seedInitialDataIfNeeded(db: SqliteDatabase) {
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM leads").get();
  const count = Number(countRow?.cnt || 0);
  if (count > 0) return;

  const now = Date.now();
  const sample1Time = new Date(now - 1000 * 60 * 42).toISOString();
  const sample2Time = new Date(now - 1000 * 60 * 190).toISOString();
  const sample3Time = new Date(now - 1000 * 60 * 420).toISOString();

  const insertLead = db.prepare(`
    INSERT INTO leads (
      id, session_id, created_at, updated_at, forwarded_at, forwarded,
      consultation_clicked, status, priority, escalated, escalation_reasons,
      client_name, email, phone, business_name, state, matter_type, summary,
      urgency, representation_needed, existing_attorney, business_or_personal,
      desired_outcome, preferred_contact_method, preferred_consultation_time,
      notes, is_sample
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLead.run(
    "lead_sample_001",
    "sample_session_1",
    sample1Time,
    sample1Time,
    sample1Time,
    1,
    1,
    "New",
    "HIGH",
    1,
    JSON.stringify(["Business Partner Dispute", "Legal Notice / Demand Letter", "Legal Deadline"]),
    "Marcus Vance",
    "mvance@vanceindustrial.io",
    "(210) 555-0194",
    "Vance Industrial Supply LLC",
    "Texas",
    "Business / Civil Dispute",
    "Minority co-founder served a demand letter contesting buyout valuation and requesting books-and-records inspection within 10 days.",
    "Urgent — 10-day response deadline on demand letter",
    "Yes",
    "Co-founder has counsel; client seeking representation",
    "Business",
    "Respond to demand letter and negotiate clean membership buyout",
    "Phone",
    "Tomorrow morning (9:00 AM – 11:30 AM CT)",
    null,
    1
  );

  const insertMsg = db.prepare(`
    INSERT INTO messages (id, lead_id, seq, role, content, timestamp, escalated, escalation_triggers, ready_to_forward)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertMsg.run(
    "m_sample_1",
    "lead_sample_001",
    0,
    "assistant",
    "Welcome to Egosa Legal PLLC. I'm the firm's virtual legal assistant. How may I help you today?",
    sample1Time,
    0,
    "[]",
    0
  );
  insertMsg.run(
    "m_sample_2",
    "lead_sample_001",
    1,
    "user",
    "My business partner just sent a demand letter through an attorney threatening a lawsuit over our LLC buyout and gave me a 10-day deadline.",
    sample1Time,
    0,
    "[]",
    0
  );
  insertMsg.run(
    "m_sample_3",
    "lead_sample_001",
    2,
    "assistant",
    "This matter may require legal analysis by an attorney. I recommend scheduling a consultation with Egosa Legal PLLC as soon as possible.\n\nI can provide general legal information, but I am not an attorney and cannot provide legal advice. Because there is an active demand letter and a 10-day deadline, let's get your details to our team right away. May I start with your full name?",
    sample1Time,
    1,
    JSON.stringify(["Business Partner Dispute", "Legal Notice / Demand Letter", "Legal Deadline"]),
    0
  );

  insertLead.run(
    "lead_sample_002",
    "sample_session_2",
    sample2Time,
    sample2Time,
    sample2Time,
    1,
    1,
    "Consultation Scheduled",
    "MEDIUM",
    0,
    "[]",
    "Elena Rostova",
    "elena@rostovacapital.com",
    "(210) 555-0148",
    "Rostova Holdings",
    "Texas",
    "Business & LLC Formation",
    "Real estate investor acquiring two San Antonio multi-family properties seeking holding LLC + subsidiary asset protection structure and custom operating agreement.",
    "Within 2–3 weeks before closing next month",
    "Yes",
    "No",
    "Business",
    "Form holding and property LLCs with strong liability separation",
    "Email",
    "Thursday afternoon",
    null,
    1
  );

  insertLead.run(
    "lead_sample_003",
    "sample_session_3",
    sample3Time,
    sample3Time,
    sample3Time,
    1,
    0,
    "Contacted",
    "MEDIUM",
    0,
    "[]",
    "David & Priya Okafor",
    "d.okafor@familymail.org",
    "(210) 555-0162",
    "N/A",
    "Texas",
    "Estate Planning",
    "Married couple with young children looking to set up a revocable living trust, wills, guardianship designations, and healthcare directives.",
    "Flexible — planning this quarter",
    "Yes",
    "No",
    "Personal",
    "Comprehensive family estate plan avoiding future probate",
    "Email",
    "Tuesday or Wednesday after 2:00 PM",
    null,
    1
  );
}

function rowToLead(row: Record<string, unknown>, messages: ChatMessage[]): LeadRecord {
  let reasons: string[] = [];
  try {
    reasons = JSON.parse(String(row.escalation_reasons || "[]"));
  } catch {
    reasons = [];
  }

  const strOrUndef = (v: unknown) =>
    typeof v === "string" && v.length > 0 ? v : undefined;

  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    forwardedAt: strOrUndef(row.forwarded_at),
    forwarded: Boolean(row.forwarded),
    consultationClicked: Boolean(row.consultation_clicked),
    status: (row.status as LeadStatus) || "New",
    priority: (row.priority as PriorityLevel) || "LOW",
    escalated: Boolean(row.escalated),
    escalationReasons: reasons,
    notes: strOrUndef(row.notes),
    isSample: Boolean(row.is_sample),
    intake: {
      clientName: strOrUndef(row.client_name),
      email: strOrUndef(row.email),
      phone: strOrUndef(row.phone),
      businessName: strOrUndef(row.business_name),
      opposingParty: strOrUndef(row.opposing_party),
      state: strOrUndef(row.state),
      matterType: strOrUndef(row.matter_type),
      summary: strOrUndef(row.summary),
      urgency: strOrUndef(row.urgency),
      representationNeeded: strOrUndef(row.representation_needed),
      existingAttorney: strOrUndef(row.existing_attorney),
      businessOrPersonal: strOrUndef(row.business_or_personal),
      desiredOutcome: strOrUndef(row.desired_outcome),
      preferredContactMethod: strOrUndef(row.preferred_contact_method),
      preferredConsultationTime: strOrUndef(row.preferred_consultation_time),
    },
    messages,
  };
}

function getMessagesForLead(db: SqliteDatabase, leadId: string): ChatMessage[] {
  const rows = db
    .prepare("SELECT * FROM messages WHERE lead_id = ? ORDER BY seq ASC")
    .all(leadId);

  return rows.map((m) => {
    let triggers: string[] = [];
    try {
      triggers = JSON.parse(String(m.escalation_triggers || "[]"));
    } catch {
      triggers = [];
    }
    return {
      id: String(m.id),
      role: (m.role as "user" | "assistant") || "assistant",
      content: String(m.content),
      timestamp: String(m.timestamp),
      escalated: Boolean(m.escalated),
      escalationTriggers: triggers,
      readyToForward: Boolean(m.ready_to_forward),
    };
  });
}

function replaceMessagesForLead(
  db: SqliteDatabase,
  leadId: string,
  messages: ChatMessage[]
) {
  if (!messages || messages.length === 0) return;
  db.prepare("DELETE FROM messages WHERE lead_id = ?").run(leadId);
  const insert = db.prepare(`
    INSERT INTO messages (
      id, lead_id, seq, role, content, timestamp, escalated, escalation_triggers, ready_to_forward
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  messages.forEach((m, idx) => {
    insert.run(
      m.id || `${leadId}_msg_${idx}`,
      leadId,
      idx,
      m.role,
      m.content,
      m.timestamp || new Date().toISOString(),
      m.escalated ? 1 : 0,
      JSON.stringify(m.escalationTriggers || []),
      m.readyToForward ? 1 : 0
    );
  });
}

export function getLeads(): LeadRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM leads ORDER BY datetime(updated_at) DESC")
    .all();
  return rows.map((r) => rowToLead(r, getMessagesForLead(db, String(r.id))));
}

export function getLeadById(id: string): LeadRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM leads WHERE id = ?").get(id);
  if (!row) return null;
  return rowToLead(row, getMessagesForLead(db, id));
}

export function mergeIntake(existing: IntakeData, incoming?: IntakeData): IntakeData {
  if (!incoming) return existing;
  const merged: IntakeData = { ...existing };
  (Object.keys(incoming) as (keyof IntakeData)[]).forEach((key) => {
    const val = incoming[key];
    if (
      val &&
      typeof val === "string" &&
      val.trim().length > 0 &&
      val.trim().toLowerCase() !== "empty"
    ) {
      merged[key] = val.trim();
    }
  });
  return merged;
}

export function upsertLeadSession(params: {
  sessionId: string;
  intake: IntakeData;
  priority: PriorityLevel;
  escalated: boolean;
  escalationReasons: string[];
  messages: ChatMessage[];
  forwarded?: boolean;
  consultationClicked?: boolean;
}): LeadRecord {
  const db = getDb();
  const existingRow = db
    .prepare("SELECT * FROM leads WHERE session_id = ?")
    .get(params.sessionId);
  const now = new Date().toISOString();

  if (existingRow) {
    const current = rowToLead(
      existingRow,
      getMessagesForLead(db, String(existingRow.id))
    );
    const priorityRank: Record<PriorityLevel, number> = {
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };
    const nextPriority =
      priorityRank[params.priority] >= priorityRank[current.priority]
        ? params.priority
        : current.priority;

    const mergedReasons = Array.from(
      new Set([...current.escalationReasons, ...params.escalationReasons])
    );
    const mergedIntake = mergeIntake(current.intake, params.intake);
    const nextForwarded = current.forwarded || Boolean(params.forwarded);
    const nextForwardedAt =
      !current.forwarded && params.forwarded ? now : current.forwardedAt || null;
    const nextClicked =
      current.consultationClicked || Boolean(params.consultationClicked);

    db.prepare(`
      UPDATE leads SET
        updated_at = ?,
        forwarded_at = ?,
        forwarded = ?,
        consultation_clicked = ?,
        priority = ?,
        escalated = ?,
        escalation_reasons = ?,
        client_name = ?,
        email = ?,
        phone = ?,
        business_name = ?,
        opposing_party = ?,
        state = ?,
        matter_type = ?,
        summary = ?,
        urgency = ?,
        representation_needed = ?,
        existing_attorney = ?,
        business_or_personal = ?,
        desired_outcome = ?,
        preferred_contact_method = ?,
        preferred_consultation_time = ?
      WHERE id = ?
    `).run(
      now,
      nextForwardedAt,
      nextForwarded ? 1 : 0,
      nextClicked ? 1 : 0,
      nextPriority,
      current.escalated || params.escalated ? 1 : 0,
      JSON.stringify(mergedReasons),
      mergedIntake.clientName || null,
      mergedIntake.email || null,
      mergedIntake.phone || null,
      mergedIntake.businessName || null,
      mergedIntake.opposingParty || null,
      mergedIntake.state || null,
      mergedIntake.matterType || null,
      mergedIntake.summary || null,
      mergedIntake.urgency || null,
      mergedIntake.representationNeeded || null,
      mergedIntake.existingAttorney || null,
      mergedIntake.businessOrPersonal || null,
      mergedIntake.desiredOutcome || null,
      mergedIntake.preferredContactMethod || null,
      mergedIntake.preferredConsultationTime || null,
      current.id
    );

    if (params.messages.length > 0) {
      replaceMessagesForLead(db, current.id, params.messages);
    }

    return getLeadById(current.id)!;
  }

  const newId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const i = params.intake;

  db.prepare(`
    INSERT INTO leads (
      id, session_id, created_at, updated_at, forwarded_at, forwarded,
      consultation_clicked, status, priority, escalated, escalation_reasons,
      client_name, email, phone, business_name, opposing_party, state, matter_type, summary,
      urgency, representation_needed, existing_attorney, business_or_personal,
      desired_outcome, preferred_contact_method, preferred_consultation_time,
      notes, is_sample
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    newId,
    params.sessionId,
    now,
    now,
    params.forwarded ? now : null,
    params.forwarded ? 1 : 0,
    params.consultationClicked ? 1 : 0,
    "New",
    params.priority,
    params.escalated ? 1 : 0,
    JSON.stringify(params.escalationReasons || []),
    i.clientName || null,
    i.email || null,
    i.phone || null,
    i.businessName || null,
    i.opposingParty || null,
    i.state || null,
    i.matterType || null,
    i.summary || null,
    i.urgency || null,
    i.representationNeeded || null,
    i.existingAttorney || null,
    i.businessOrPersonal || null,
    i.desiredOutcome || null,
    i.preferredContactMethod || null,
    i.preferredConsultationTime || null,
    null,
    0
  );

  if (params.messages.length > 0) {
    replaceMessagesForLead(db, newId, params.messages);
  }

  return getLeadById(newId)!;
}

export function updateLeadById(
  id: string,
  patch: {
    status?: LeadStatus;
    priority?: PriorityLevel;
    notes?: string;
    forwarded?: boolean;
    consultationClicked?: boolean;
    intake?: Partial<IntakeData>;
  }
): LeadRecord | null {
  const db = getDb();
  const current = getLeadById(id);
  if (!current) return null;

  const now = new Date().toISOString();
  const nextIntake = patch.intake
    ? mergeIntake(current.intake, patch.intake)
    : current.intake;
  const nextForwarded =
    patch.forwarded !== undefined ? patch.forwarded : current.forwarded;
  const nextForwardedAt =
    !current.forwarded && patch.forwarded ? now : current.forwardedAt || null;
  const nextClicked =
    patch.consultationClicked !== undefined
      ? patch.consultationClicked
      : current.consultationClicked;

  db.prepare(`
    UPDATE leads SET
      updated_at = ?,
      status = ?,
      priority = ?,
      notes = ?,
      forwarded = ?,
      forwarded_at = ?,
      consultation_clicked = ?,
      client_name = ?,
      email = ?,
      phone = ?,
      business_name = ?,
      opposing_party = ?,
      state = ?,
      matter_type = ?,
      summary = ?,
      urgency = ?,
      preferred_contact_method = ?,
      preferred_consultation_time = ?
    WHERE id = ?
  `).run(
    now,
    patch.status ?? current.status,
    patch.priority ?? current.priority,
    patch.notes !== undefined ? patch.notes : current.notes || null,
    nextForwarded ? 1 : 0,
    nextForwardedAt,
    nextClicked ? 1 : 0,
    nextIntake.clientName || null,
    nextIntake.email || null,
    nextIntake.phone || null,
    nextIntake.businessName || null,
    nextIntake.opposingParty || null,
    nextIntake.state || null,
    nextIntake.matterType || null,
    nextIntake.summary || null,
    nextIntake.urgency || null,
    nextIntake.preferredContactMethod || null,
    nextIntake.preferredConsultationTime || null,
    id
  );

  return getLeadById(id);
}

export function deleteLeadById(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM leads WHERE id = ?").run(id);
  return res.changes > 0;
}

export function getSettings(): FirmSettings {
  const db = getDb();
  const defaults: FirmSettings = {
    firmName: "Egosa Legal PLLC",
    domain: process.env.domain || "egosalegal.com",
    firmEmail: "contact@egosalegal.com",
    billingEmail: "billing@egosalegal.com",
    location: "San Antonio, Texas (Consultations by Appointment)",
    officeHours: "By Appointment • Monday – Friday",
    timezone: "America/Chicago",
    availableDays: "1,2,3,4,5",
    dayStartHour: "09:00",
    dayEndHour: "17:00",
    slotDurationMin: "30",
    blockedDates: "",
  };

  const rows = db.prepare("SELECT key, value FROM settings").all();
  if (rows.length === 0) {
    const insert = db.prepare(
      "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)"
    );
    (Object.keys(defaults) as (keyof FirmSettings)[]).forEach((k) => {
      insert.run(k, defaults[k]);
    });
    return defaults;
  }

  const stored: Partial<FirmSettings> = {};
  for (const r of rows) {
    const k = String(r.key) as keyof FirmSettings;
    if (k in defaults) {
      stored[k] = String(r.value);
    }
  }
  return { ...defaults, ...stored };
}

export function updateSettings(patch: Partial<FirmSettings>): FirmSettings {
  const db = getDb();
  const current = getSettings();
  const next = { ...current, ...patch };
  const upsert = db.prepare(
    "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)"
  );
  (Object.keys(next) as (keyof FirmSettings)[]).forEach((k) => {
    if (next[k] !== undefined) {
      upsert.run(k, String(next[k]));
    }
  });
  return next;
}

function parseTimeMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return (isNaN(h) ? 9 : h) * 60 + (isNaN(m) ? 0 : m);
}

function formatMinutesToHHMM(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = parseInt(hStr, 10);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || "00"} ${period}`;
}

function rowToAppointment(row: Record<string, unknown>): AppointmentRecord {
  const strOrUndef = (v: unknown) =>
    typeof v === "string" && v.length > 0 ? v : undefined;

  return {
    id: String(row.id),
    leadId: strOrUndef(row.lead_id),
    dateIso: String(row.date_iso),
    startTime: String(row.start_time),
    endTime: String(row.end_time),
    timezone: String(row.timezone || "America/Chicago"),
    status: (row.status as AppointmentStatus) || "Confirmed",
    clientName: String(row.client_name),
    email: String(row.email),
    phone: String(row.phone),
    state: strOrUndef(row.state),
    matterType: String(row.matter_type),
    opposingParty: strOrUndef(row.opposing_party),
    notes: strOrUndef(row.notes),
    escalated: Boolean(row.escalated),
    createdAt: String(row.created_at),
  };
}

export function getAppointments(): AppointmentRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM appointments ORDER BY date_iso ASC, start_time ASC"
    )
    .all();
  return rows.map(rowToAppointment);
}

export function getAvailableSlotsForDate(dateIso: string): {
  dateIso: string;
  available: boolean;
  slots: { startTime: string; endTime: string; label: string }[];
} {
  const db = getDb();
  const settings = getSettings();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return { dateIso, available: false, slots: [] };
  }

  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dayOfWeek = dateObj.getUTCDay(); // 0=Sun..6=Sat

  const allowedDays = settings.availableDays
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n));

  const blockedSet = new Set(
    settings.blockedDates
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );

  // Disallow dates in the past (compared against today's YYYY-MM-DD in local/CT)
  const todayIso = new Date().toLocaleDateString("en-CA", {
    timeZone: settings.timezone || "America/Chicago",
  });

  if (
    dateIso < todayIso ||
    !allowedDays.includes(dayOfWeek) ||
    blockedSet.has(dateIso)
  ) {
    return { dateIso, available: false, slots: [] };
  }

  const startMin = parseTimeMinutes(settings.dayStartHour || "09:00");
  const endMin = parseTimeMinutes(settings.dayEndHour || "17:00");
  const duration = Math.max(
    15,
    parseInt(settings.slotDurationMin || "30", 10) || 30
  );

  const bookedRows = db
    .prepare(
      "SELECT start_time FROM appointments WHERE date_iso = ? AND status != 'Cancelled'"
    )
    .all(dateIso);
  const bookedStarts = new Set(bookedRows.map((r) => String(r.start_time)));

  // If booking for today, filter out past hours in firm timezone
  let nowMinutesInTz = -1;
  if (dateIso === todayIso) {
    const nowParts = new Intl.DateTimeFormat("en-US", {
      timeZone: settings.timezone || "America/Chicago",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());
    const hh = parseInt(
      nowParts.find((p) => p.type === "hour")?.value || "0",
      10
    );
    const mm = parseInt(
      nowParts.find((p) => p.type === "minute")?.value || "0",
      10
    );
    nowMinutesInTz = hh * 60 + mm + 30; // 30-min buffer
  }

  const slots: { startTime: string; endTime: string; label: string }[] = [];
  for (let t = startMin; t + duration <= endMin; t += duration) {
    // Skip 12:00-13:00 lunch hour if day spans across noon
    if (t >= 12 * 60 && t < 13 * 60 && endMin - startMin >= 360) {
      continue;
    }
    if (nowMinutesInTz >= 0 && t < nowMinutesInTz) {
      continue;
    }
    const st = formatMinutesToHHMM(t);
    const et = formatMinutesToHHMM(t + duration);
    if (!bookedStarts.has(st)) {
      slots.push({
        startTime: st,
        endTime: et,
        label: formatTime12h(st),
      });
    }
  }

  return {
    dateIso,
    available: slots.length > 0,
    slots,
  };
}

export function createAppointment(params: {
  leadId?: string;
  sessionId?: string;
  dateIso: string;
  startTime: string;
  clientName: string;
  email: string;
  phone: string;
  state?: string;
  matterType: string;
  opposingParty?: string;
  notes?: string;
  escalated?: boolean;
}): { appointment?: AppointmentRecord; conflict?: boolean } {
  const db = getDb();
  const settings = getSettings();
  const duration = Math.max(
    15,
    parseInt(settings.slotDurationMin || "30", 10) || 30
  );
  const startMin = parseTimeMinutes(params.startTime);
  const endTime = formatMinutesToHHMM(startMin + duration);

  // Verify slot is still open
  const existing = db
    .prepare(
      "SELECT id FROM appointments WHERE date_iso = ? AND start_time = ? AND status != 'Cancelled'"
    )
    .get(params.dateIso, params.startTime);

  if (existing) {
    return { conflict: true };
  }

  const slotLabel = `${params.dateIso} at ${formatTime12h(params.startTime)} CT`;
  let linkedLeadId = params.leadId;

  // Link to existing lead or create a lead in SQLite automatically
  if (linkedLeadId && getLeadById(linkedLeadId)) {
    updateLeadById(linkedLeadId, {
      status: "Consultation Scheduled",
      forwarded: true,
      consultationClicked: true,
      intake: {
        clientName: params.clientName,
        email: params.email,
        phone: params.phone,
        state: params.state,
        matterType: params.matterType,
        opposingParty: params.opposingParty,
        preferredConsultationTime: slotLabel,
        summary: params.notes,
      },
    });
  } else {
    const createdLead = upsertLeadSession({
      sessionId:
        params.sessionId ||
        `cal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      priority: params.escalated ? "HIGH" : "MEDIUM",
      escalated: Boolean(params.escalated),
      escalationReasons: params.escalated ? ["Priority Calendar Booking"] : [],
      forwarded: true,
      consultationClicked: true,
      messages: [],
      intake: {
        clientName: params.clientName,
        email: params.email,
        phone: params.phone,
        state: params.state,
        matterType: params.matterType,
        opposingParty: params.opposingParty,
        urgency: params.escalated ? "Urgent — Priority Consultation" : "Scheduled Consultation",
        preferredContactMethod: "Calendar Appointment",
        preferredConsultationTime: slotLabel,
        summary: params.notes || `Consultation booked for ${slotLabel}`,
      },
    });
    updateLeadById(createdLead.id, { status: "Consultation Scheduled" });
    linkedLeadId = createdLead.id;
  }

  const apptId = `appt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO appointments (
        id, lead_id, date_iso, start_time, end_time, timezone, status,
        client_name, email, phone, state, matter_type, opposing_party,
        notes, escalated, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'Confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      apptId,
      linkedLeadId || null,
      params.dateIso,
      params.startTime,
      endTime,
      settings.timezone || "America/Chicago",
      params.clientName.trim(),
      params.email.trim(),
      params.phone.trim(),
      params.state?.trim() || null,
      params.matterType.trim(),
      params.opposingParty?.trim() || null,
      params.notes?.trim() || null,
      params.escalated ? 1 : 0,
      now
    );
  } catch {
    return { conflict: true };
  }

  const saved = db
    .prepare("SELECT * FROM appointments WHERE id = ?")
    .get(apptId);
  return { appointment: saved ? rowToAppointment(saved) : undefined };
}

export function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): AppointmentRecord | null {
  const db = getDb();
  const res = db
    .prepare("UPDATE appointments SET status = ? WHERE id = ?")
    .run(status, id);
  if (res.changes === 0) return null;
  const row = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
  return row ? rowToAppointment(row) : null;
}

export function deleteAppointmentById(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM appointments WHERE id = ?").run(id);
  return res.changes > 0;
}

export function getDatabaseMetadata() {
  const db = getDb();
  const leadCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM leads").get()?.c || 0
  );
  const messageCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM messages").get()?.c || 0
  );
  const appointmentCount = Number(
    db
      .prepare("SELECT COUNT(*) as c FROM appointments WHERE status != 'Cancelled'")
      .get()?.c || 0
  );
  const sizeBytes = fs.existsSync(DB_PATH) ? fs.statSync(DB_PATH).size : 0;
  return {
    engine: "SQLite (node:sqlite • WAL Mode)",
    file: "data/egosa_legal.db",
    leadCount,
    messageCount,
    appointmentCount,
    sizeBytes,
  };
}

export function exportSqliteSnapshot(): Buffer {
  const db = getDb();
  const backupPath = path.join(DATA_DIR, `egosa_backup_${Date.now()}.sqlite`);
  const escaped = backupPath.replace(/'/g, "''");
  db.exec(`VACUUM INTO '${escaped}';`);
  const buffer = fs.readFileSync(backupPath);
  fs.unlinkSync(backupPath);
  return buffer;
}
