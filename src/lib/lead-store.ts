import fs from "fs";
import os from "os";
import path from "path";
import { createClient, type Client, type InValue } from "@libsql/client/web";
import {
  AppointmentRecord,
  AppointmentStatus,
  ChatMessage,
  DocumentOrderRecord,
  DocumentOrderStatus,
  EngagementCommitmentRecord,
  EngagementStatus,
  FirmSettings,
  IntakeData,
  LeadRecord,
  LeadStatus,
  PortalUserRecord,
  PriorityLevel,
  UserRole,
} from "./types";

/**
 * Unified Async SQLite Interface supporting:
 * 1. Turso Cloud SQLite (@libsql/client/web) when TURSO_DATABASE_URL is set — 100% persistent on Netlify/Vercel!
 * 2. Local / Hostinger VPS Disk SQLite (node:sqlite) at data/egosa_legal.db (auto-falling back to os.tmpdir() on read-only serverless filesystems).
 */
interface AsyncDbAdapter {
  mode: "turso" | "local-sqlite" | "tmp-sqlite";
  label: string;
  fileOrUrl: string;
  execute: (sql: string, args?: InValue[]) => Promise<Record<string, unknown>[]>;
  executeRun: (
    sql: string,
    args?: InValue[]
  ) => Promise<{ changes: number }>;
  rawLocalDb?: {
    exec: (sql: string) => void;
    dbPath: string;
  };
}

let adapterPromise: Promise<AsyncDbAdapter> | null = null;

interface NodeSqliteStatement {
  run: (...params: unknown[]) => { changes: number };
  all: (...params: unknown[]) => Record<string, unknown>[];
}

interface NodeSqliteDb {
  exec: (sql: string) => void;
  prepare: (sql: string) => NodeSqliteStatement;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS leads (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(priority, escalated, updated_at DESC)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    seq INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    escalated INTEGER NOT NULL DEFAULT 0,
    escalation_triggers TEXT NOT NULL DEFAULT '[]',
    ready_to_forward INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_messages_lead_id ON messages(lead_id, seq ASC)`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS appointments (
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
    meeting_url TEXT,
    host_email TEXT,
    escalated INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_appointment ON appointments(date_iso, start_time) WHERE status != 'Cancelled'`,
  `CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date_iso ASC, start_time ASC)`,
  `CREATE TABLE IF NOT EXISTS document_orders (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    service_id TEXT NOT NULL,
    service_name TEXT NOT NULL,
    category TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT NOT NULL DEFAULT '',
    add_ons TEXT NOT NULL DEFAULT '[]',
    membership_plan TEXT NOT NULL DEFAULT 'none',
    base_price REAL NOT NULL DEFAULT 0,
    total_price REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Generated',
    inputs_json TEXT NOT NULL DEFAULT '{}',
    document_title TEXT NOT NULL,
    document_body TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_document_orders_created ON document_orders(created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS portal_users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'client',
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_portal_users_email ON portal_users(email)`,
  `CREATE TABLE IF NOT EXISTS engagement_commitments (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    track_id TEXT NOT NULL,
    scenario_id TEXT NOT NULL,
    service_title TEXT NOT NULL,
    billing_basis TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    business_name TEXT NOT NULL DEFAULT '',
    opposing_party TEXT NOT NULL DEFAULT 'N/A',
    state TEXT NOT NULL DEFAULT 'Texas',
    matter_summary TEXT NOT NULL DEFAULT '',
    base_fee REAL NOT NULL DEFAULT 0,
    rush_requested INTEGER NOT NULL DEFAULT 0,
    rush_surcharge REAL NOT NULL DEFAULT 0,
    self_serve_credit REAL NOT NULL DEFAULT 0,
    credited_order_id TEXT,
    agreed_fee REAL NOT NULL DEFAULT 0,
    deliverables TEXT NOT NULL DEFAULT '',
    turnaround_revisions TEXT NOT NULL DEFAULT '',
    electronic_signature TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Accepted — Pending Conflict Check'
  )`,
  `CREATE INDEX IF NOT EXISTS idx_engagements_created ON engagement_commitments(created_at DESC)`,
];

async function createTursoAdapter(url: string, authToken?: string): Promise<AsyncDbAdapter> {
  const client: Client = createClient({
    url,
    authToken: authToken || undefined,
  });

  // Execute all schema DDL statements in a single batched HTTP pipeline roundtrip (~100ms instead of 15 roundtrips)
  await client.batch(SCHEMA_STATEMENTS, "write");

  const hostLabel = url.replace(/^libsql:\/\//, "").replace(/^https?:\/\//, "");

  const adapter: AsyncDbAdapter = {
    mode: "turso",
    label: "Cloud Storage",
    fileOrUrl: hostLabel,
    execute: async (sql: string, args: InValue[] = []) => {
      const res = await client.execute({ sql, args });
      return res.rows.map((r) => ({ ...(r as Record<string, unknown>) }));
    },
    executeRun: async (sql: string, args: InValue[] = []) => {
      const res = await client.execute({ sql, args });
      return { changes: Number(res.rowsAffected || 0) };
    },
  };

  await seedInitialDataIfNeeded(adapter);
  return adapter;
}

async function createLocalSqliteAdapter(): Promise<AsyncDbAdapter> {
  let sqliteMod: { DatabaseSync: new (filename: string) => NodeSqliteDb } | null =
    null;
  try {
    sqliteMod = eval("require")("node:sqlite");
  } catch {
    sqliteMod = null;
  }

  // Graceful fallback if deployed on Node < 22.5 before TURSO_DATABASE_URL is attached
  if (!sqliteMod) {
    return {
      mode: "tmp-sqlite",
      label: "Awaiting TURSO_DATABASE_URL on Vercel (Node < 22 fallback)",
      fileOrUrl: "Connect Turso in Vercel Storage/Env Vars",
      execute: async () => [],
      executeRun: async () => ({ changes: 0 }),
    };
  }

  let dbPath = path.join(process.cwd(), "data", "egosa_legal.db");
  let isTmpFallback = false;

  try {
    const dataDir = path.dirname(dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    // Test write access for serverless read-only /var/task detection
    fs.accessSync(dataDir, fs.constants.W_OK);
  } catch {
    dbPath = path.join(os.tmpdir(), "egosa_legal.db");
    isTmpFallback = true;
  }

  const db = new sqliteMod.DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  for (const stmt of SCHEMA_STATEMENTS) {
    db.exec(stmt);
  }
  try {
    db.exec("ALTER TABLE leads ADD COLUMN opposing_party TEXT;");
  } catch {
    // Column already exists
  }
  try {
    db.exec("ALTER TABLE appointments ADD COLUMN meeting_url TEXT;");
  } catch {
    // Column already exists
  }
  try {
    db.exec("ALTER TABLE appointments ADD COLUMN host_email TEXT;");
  } catch {
    // Column already exists
  }

  const adapter: AsyncDbAdapter = {
    mode: isTmpFallback ? "tmp-sqlite" : "local-sqlite",
    label: isTmpFallback
      ? "SQLite (/tmp Serverless — Set TURSO_DATABASE_URL for permanent storage)"
      : "SQLite (node:sqlite • WAL Mode)",
    fileOrUrl: isTmpFallback ? "/tmp/egosa_legal.db" : "data/egosa_legal.db",
    rawLocalDb: { exec: (s: string) => db.exec(s), dbPath },
    execute: async (sql: string, args: InValue[] = []) => {
      return db.prepare(sql).all(...args);
    },
    executeRun: async (sql: string, args: InValue[] = []) => {
      const res = db.prepare(sql).run(...args);
      return { changes: Number(res.changes || 0) };
    },
  };

  await seedInitialDataIfNeeded(adapter);
  return adapter;
}

async function getDb(): Promise<AsyncDbAdapter> {
  if (!adapterPromise) {
    const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
    const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();
    adapterPromise = tursoUrl
      ? createTursoAdapter(tursoUrl, tursoToken)
      : createLocalSqliteAdapter();
  }
  return adapterPromise;
}

async function seedInitialDataIfNeeded(db: AsyncDbAdapter) {
  const rows = await db.execute("SELECT COUNT(*) as cnt FROM leads");
  const count = Number(rows[0]?.cnt || 0);
  if (count > 0) return;

  const now = Date.now();
  const sample1Time = new Date(now - 1000 * 60 * 42).toISOString();
  const sample2Time = new Date(now - 1000 * 60 * 190).toISOString();
  const sample3Time = new Date(now - 1000 * 60 * 420).toISOString();

  const insertSql = `
    INSERT INTO leads (
      id, session_id, created_at, updated_at, forwarded_at, forwarded,
      consultation_clicked, status, priority, escalated, escalation_reasons,
      client_name, email, phone, business_name, opposing_party, state, matter_type, summary,
      urgency, representation_needed, existing_attorney, business_or_personal,
      desired_outcome, preferred_contact_method, preferred_consultation_time,
      notes, is_sample
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  await db.executeRun(insertSql, [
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
    "Co-Founder (Minority Member)",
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
    1,
  ]);

  const msgSql = `
    INSERT INTO messages (id, lead_id, seq, role, content, timestamp, escalated, escalation_triggers, ready_to_forward)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  await db.executeRun(msgSql, [
    "m_sample_1",
    "lead_sample_001",
    0,
    "assistant",
    "Welcome to Egosa Legal PLLC. I'm the firm's virtual legal assistant. How may I help you today?",
    sample1Time,
    0,
    "[]",
    0,
  ]);
  await db.executeRun(msgSql, [
    "m_sample_2",
    "lead_sample_001",
    1,
    "user",
    "My business partner just sent a demand letter through an attorney threatening a lawsuit over our LLC buyout and gave me a 10-day deadline.",
    sample1Time,
    0,
    "[]",
    0,
  ]);
  await db.executeRun(msgSql, [
    "m_sample_3",
    "lead_sample_001",
    2,
    "assistant",
    "This matter may require legal analysis by an attorney. I recommend scheduling a consultation with Egosa Legal PLLC as soon as possible.\n\nI can provide general legal information, but I am not an attorney and cannot provide legal advice. Because there is an active demand letter and a 10-day deadline, let's get your details to our team right away. May I start with your full name?",
    sample1Time,
    1,
    JSON.stringify(["Business Partner Dispute", "Legal Notice / Demand Letter", "Legal Deadline"]),
    0,
  ]);

  await db.executeRun(insertSql, [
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
    "N/A",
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
    1,
  ]);

  await db.executeRun(insertSql, [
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
    "N/A",
    "Texas",
    "Estate Planning, Wills & Trusts",
    "Married couple with young children looking to set up a revocable living trust, wills, guardianship designations, and healthcare directives.",
    "Flexible — planning this quarter",
    "Yes",
    "No",
    "Personal",
    "Comprehensive family estate plan avoiding future probate",
    "Email",
    "Tuesday or Wednesday after 2:00 PM",
    null,
    1,
  ]);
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
    forwarded: Boolean(Number(row.forwarded)),
    consultationClicked: Boolean(Number(row.consultation_clicked)),
    status: (row.status as LeadStatus) || "New",
    priority: (row.priority as PriorityLevel) || "LOW",
    escalated: Boolean(Number(row.escalated)),
    escalationReasons: reasons,
    notes: strOrUndef(row.notes),
    isSample: Boolean(Number(row.is_sample)),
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

async function getMessagesForLead(
  db: AsyncDbAdapter,
  leadId: string
): Promise<ChatMessage[]> {
  const rows = await db.execute(
    "SELECT * FROM messages WHERE lead_id = ? ORDER BY seq ASC",
    [leadId]
  );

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
      escalated: Boolean(Number(m.escalated)),
      escalationTriggers: triggers,
      readyToForward: Boolean(Number(m.ready_to_forward)),
    };
  });
}

async function replaceMessagesForLead(
  db: AsyncDbAdapter,
  leadId: string,
  messages: ChatMessage[]
) {
  if (!messages || messages.length === 0) return;
  await db.executeRun("DELETE FROM messages WHERE lead_id = ?", [leadId]);
  const placeholders = messages.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?)").join(", ");
  const flatArgs: InValue[] = [];
  for (let idx = 0; idx < messages.length; idx++) {
    const m = messages[idx];
    flatArgs.push(
      `${leadId}_msg_${idx}`,
      leadId,
      idx,
      m.role,
      m.content,
      m.timestamp || new Date().toISOString(),
      m.escalated ? 1 : 0,
      JSON.stringify(m.escalationTriggers || []),
      m.readyToForward ? 1 : 0
    );
  }
  await db.executeRun(
    `INSERT INTO messages (
      id, lead_id, seq, role, content, timestamp, escalated, escalation_triggers, ready_to_forward
    ) VALUES ${placeholders}`,
    flatArgs
  );
}

export async function getLeads(): Promise<LeadRecord[]> {
  const db = await getDb();
  const rows = await db.execute(
    "SELECT * FROM leads ORDER BY datetime(updated_at) DESC"
  );
  const allMessages = await db.execute(
    "SELECT * FROM messages ORDER BY lead_id, seq ASC"
  );

  const grouped = new Map<string, ChatMessage[]>();
  for (const m of allMessages) {
    const lid = String(m.lead_id);
    let triggers: string[] = [];
    try {
      triggers = JSON.parse(String(m.escalation_triggers || "[]"));
    } catch {
      triggers = [];
    }
    const list = grouped.get(lid) || [];
    list.push({
      id: String(m.id),
      role: (m.role as "user" | "assistant") || "assistant",
      content: String(m.content),
      timestamp: String(m.timestamp),
      escalated: Boolean(Number(m.escalated)),
      escalationTriggers: triggers,
      readyToForward: Boolean(Number(m.ready_to_forward)),
    });
    grouped.set(lid, list);
  }

  return rows.map((r) => rowToLead(r, grouped.get(String(r.id)) || []));
}

export async function getLeadById(id: string): Promise<LeadRecord | null> {
  const db = await getDb();
  const rows = await db.execute("SELECT * FROM leads WHERE id = ?", [id]);
  if (rows.length === 0) return null;
  const msgs = await getMessagesForLead(db, id);
  return rowToLead(rows[0], msgs);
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

export async function upsertLeadSession(params: {
  sessionId: string;
  intake: IntakeData;
  priority: PriorityLevel;
  escalated: boolean;
  escalationReasons: string[];
  messages: ChatMessage[];
  forwarded?: boolean;
  consultationClicked?: boolean;
}): Promise<LeadRecord> {
  const db = await getDb();
  const existingRows = await db.execute(
    "SELECT * FROM leads WHERE session_id = ?",
    [params.sessionId]
  );
  const now = new Date().toISOString();

  if (existingRows.length > 0) {
    const existingRow = existingRows[0];
    const currentId = String(existingRow.id);
    const currentMsgs = await getMessagesForLead(db, currentId);
    const current = rowToLead(existingRow, currentMsgs);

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

    await db.executeRun(
      `UPDATE leads SET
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
      WHERE id = ?`,
      [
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
        current.id,
      ]
    );

    if (params.messages.length > 0) {
      await replaceMessagesForLead(db, current.id, params.messages);
    }

    return (await getLeadById(current.id))!;
  }

  const newId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const i = params.intake;

  await db.executeRun(
    `INSERT INTO leads (
      id, session_id, created_at, updated_at, forwarded_at, forwarded,
      consultation_clicked, status, priority, escalated, escalation_reasons,
      client_name, email, phone, business_name, opposing_party, state, matter_type, summary,
      urgency, representation_needed, existing_attorney, business_or_personal,
      desired_outcome, preferred_contact_method, preferred_consultation_time,
      notes, is_sample
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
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
      0,
    ]
  );

  if (params.messages.length > 0) {
    await replaceMessagesForLead(db, newId, params.messages);
  }

  return (await getLeadById(newId))!;
}

export async function updateLeadById(
  id: string,
  patch: {
    status?: LeadStatus;
    priority?: PriorityLevel;
    notes?: string;
    forwarded?: boolean;
    consultationClicked?: boolean;
    intake?: Partial<IntakeData>;
  }
): Promise<LeadRecord | null> {
  const db = await getDb();
  const current = await getLeadById(id);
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

  await db.executeRun(
    `UPDATE leads SET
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
    WHERE id = ?`,
    [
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
      id,
    ]
  );

  return getLeadById(id);
}

export async function deleteLeadById(id: string): Promise<boolean> {
  const db = await getDb();
  const res = await db.executeRun("DELETE FROM leads WHERE id = ?", [id]);
  return res.changes > 0;
}

export async function getSettings(): Promise<FirmSettings> {
  const db = await getDb();
  const defaults: FirmSettings = {
    firmName: "Egosa Legal PLLC",
    domain: process.env.domain || "egosalegal.com",
    firmEmail: "contact@egosalegal.com",
    billingEmail: "billing@egosalegal.com",
    videoMeetingUrl: process.env.VIDEO_MEETING_URL || "",
    location: "San Antonio, Texas (Consultations by Appointment)",
    officeHours: "By Appointment • Monday – Friday",
    timezone: "America/Chicago",
    availableDays: "1,2,3,4,5",
    dayStartHour: "09:00",
    dayEndHour: "17:00",
    slotDurationMin: "30",
    blockedDates: "",
    docgenModelTier1: process.env.DOCGEN_MODEL_TIER_1 || "qwen/qwen3.8-flash",
    docgenModelTier2: process.env.DOCGEN_MODEL_TIER_2 || "deepseek/deepseek-v3.2",
    docgenModelTier3: process.env.DOCGEN_MODEL_TIER_3 || "z-ai/glm-5.3-flashx-legal",
    docgenCustomApiUrl: process.env.DOCGEN_CUSTOM_API_URL || "",
  };

  const rows = await db.execute("SELECT key, value FROM settings");
  if (rows.length === 0) {
    for (const k of Object.keys(defaults) as (keyof FirmSettings)[]) {
      await db.executeRun(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        [k, defaults[k] ?? ""]
      );
    }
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

export async function updateSettings(
  patch: Partial<FirmSettings>
): Promise<FirmSettings> {
  const db = await getDb();
  const current = await getSettings();
  const next = { ...current, ...patch };
  for (const k of Object.keys(next) as (keyof FirmSettings)[]) {
    if (next[k] !== undefined) {
      await db.executeRun(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        [k, String(next[k])]
      );
    }
  }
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
    meetingUrl: strOrUndef(row.meeting_url),
    escalated: Boolean(Number(row.escalated)),
    createdAt: String(row.created_at),
  };
}

export async function getAppointments(): Promise<AppointmentRecord[]> {
  const db = await getDb();
  const rows = await db.execute(
    "SELECT * FROM appointments ORDER BY date_iso ASC, start_time ASC"
  );
  return rows.map(rowToAppointment);
}

export async function getAvailableSlotsForDate(dateIso: string): Promise<{
  dateIso: string;
  available: boolean;
  slots: { startTime: string; endTime: string; label: string }[];
}> {
  const db = await getDb();
  const settings = await getSettings();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return { dateIso, available: false, slots: [] };
  }

  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dayOfWeek = dateObj.getUTCDay();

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

  const bookedRows = await db.execute(
    "SELECT start_time FROM appointments WHERE date_iso = ? AND status != 'Cancelled'",
    [dateIso]
  );
  const bookedStarts = new Set(bookedRows.map((r) => String(r.start_time)));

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
    nowMinutesInTz = hh * 60 + mm + 30;
  }

  const slots: { startTime: string; endTime: string; label: string }[] = [];
  for (let t = startMin; t + duration <= endMin; t += duration) {
    if (t >= 12 * 60 && t < 13 * 60 && endMin - startMin >= 360) continue;
    if (nowMinutesInTz >= 0 && t < nowMinutesInTz) continue;
    const st = formatMinutesToHHMM(t);
    const et = formatMinutesToHHMM(t + duration);
    if (!bookedStarts.has(st)) {
      slots.push({ startTime: st, endTime: et, label: formatTime12h(st) });
    }
  }

  return { dateIso, available: slots.length > 0, slots };
}

export async function createAppointment(params: {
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
}): Promise<{ appointment?: AppointmentRecord; conflict?: boolean }> {
  const db = await getDb();
  const settings = await getSettings();
  const duration = Math.max(
    15,
    parseInt(settings.slotDurationMin || "30", 10) || 30
  );
  const startMin = parseTimeMinutes(params.startTime);
  const endTime = formatMinutesToHHMM(startMin + duration);

  const existing = await db.execute(
    "SELECT id FROM appointments WHERE date_iso = ? AND start_time = ? AND status != 'Cancelled'",
    [params.dateIso, params.startTime]
  );
  if (existing.length > 0) {
    return { conflict: true };
  }

  const slotLabel = `${params.dateIso} at ${formatTime12h(params.startTime)} CT`;
  let linkedLeadId = params.leadId;

  if (linkedLeadId && (await getLeadById(linkedLeadId))) {
    await updateLeadById(linkedLeadId, {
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
    const createdLead = await upsertLeadSession({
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
        urgency: params.escalated
          ? "Urgent — Priority Consultation"
          : "Scheduled Consultation",
        preferredContactMethod: "Calendar Appointment",
        preferredConsultationTime: slotLabel,
        summary: params.notes || `Consultation booked for ${slotLabel}`,
      },
    });
    await updateLeadById(createdLead.id, { status: "Consultation Scheduled" });
    linkedLeadId = createdLead.id;
  }

  const apptId = `appt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const roomToken = Math.random().toString(36).slice(2, 10);
  const configuredRoom = settings.videoMeetingUrl?.trim();
  const meetingUrl =
    configuredRoom && configuredRoom.startsWith("http")
      ? configuredRoom
      : `https://meet.jit.si/EgosaLegal-${params.dateIso.replace(/-/g, "")}-${roomToken}`;
  const hostEmail = settings.firmEmail?.trim() || "contact@egosalegal.com";

  try {
    await db.executeRun(
      `INSERT INTO appointments (
        id, lead_id, date_iso, start_time, end_time, timezone, status,
        client_name, email, phone, state, matter_type, opposing_party,
        notes, meeting_url, host_email, escalated, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'Confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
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
        meetingUrl,
        hostEmail,
        params.escalated ? 1 : 0,
        now,
      ]
    );
  } catch {
    return { conflict: true };
  }

  const saved = await db.execute("SELECT * FROM appointments WHERE id = ?", [
    apptId,
  ]);
  return { appointment: saved[0] ? rowToAppointment(saved[0]) : undefined };
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<AppointmentRecord | null> {
  const db = await getDb();
  const res = await db.executeRun(
    "UPDATE appointments SET status = ? WHERE id = ?",
    [status, id]
  );
  if (res.changes === 0) return null;
  const rows = await db.execute("SELECT * FROM appointments WHERE id = ?", [id]);
  return rows[0] ? rowToAppointment(rows[0]) : null;
}

export async function deleteAppointmentById(id: string): Promise<boolean> {
  const db = await getDb();
  const res = await db.executeRun("DELETE FROM appointments WHERE id = ?", [id]);
  return res.changes > 0;
}

export async function getDatabaseMetadata() {
  const db = await getDb();
  const lRows = await db.execute("SELECT COUNT(*) as c FROM leads");
  const mRows = await db.execute("SELECT COUNT(*) as c FROM messages");
  const aRows = await db.execute(
    "SELECT COUNT(*) as c FROM appointments WHERE status != 'Cancelled'"
  );

  return {
    engine: db.label,
    file: db.fileOrUrl,
    mode: db.mode,
    leadCount: Number(lRows[0]?.c || 0),
    messageCount: Number(mRows[0]?.c || 0),
    appointmentCount: Number(aRows[0]?.c || 0),
  };
}

function sqlLiteral(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

export async function exportDatabaseBackup(): Promise<{
  buffer: Buffer;
  filename: string;
  contentType: string;
}> {
  const db = await getDb();
  const dateTag = new Date().toISOString().slice(0, 10);

  if (db.rawLocalDb) {
    const backupPath = path.join(
      os.tmpdir(),
      `egosa_backup_${Date.now()}.sqlite`
    );
    const escaped = backupPath.replace(/'/g, "''");
    db.rawLocalDb.exec(`VACUUM INTO '${escaped}';`);
    const buffer = fs.readFileSync(backupPath);
    fs.unlinkSync(backupPath);
    return {
      buffer,
      filename: `egosa-legal-${dateTag}.sqlite`,
      contentType: "application/x-sqlite3",
    };
  }

  // Cloud Turso mode: generate a portable SQLite .sql dump
  const lines: string[] = [
    "-- Egosa Legal PLLC Portable SQLite Backup",
    "BEGIN TRANSACTION;",
    ...SCHEMA_STATEMENTS.map((s) => `${s};`),
  ];

  for (const table of ["leads", "messages", "appointments", "document_orders", "engagement_commitments", "portal_users", "settings"]) {
    const rows = await db.execute(`SELECT * FROM ${table}`);
    for (const r of rows) {
      const cols = Object.keys(r);
      const vals = cols.map((c) => sqlLiteral(r[c]));
      lines.push(
        `INSERT OR REPLACE INTO ${table} (${cols.join(", ")}) VALUES (${vals.join(", ")});`
      );
    }
  }
  lines.push("COMMIT;");

  return {
    buffer: Buffer.from(lines.join("\n"), "utf-8"),
    filename: `egosa-legal-records-${dateTag}.sql`,
    contentType: "application/sql; charset=utf-8",
  };
}

function rowToDocumentOrder(row: Record<string, unknown>): DocumentOrderRecord {
  let addOns: string[] = [];
  let inputs: Record<string, string> = {};
  try {
    addOns = JSON.parse(String(row.add_ons || "[]"));
  } catch {
    addOns = [];
  }
  try {
    inputs = JSON.parse(String(row.inputs_json || "{}"));
  } catch {
    inputs = {};
  }

  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    serviceId: String(row.service_id),
    serviceName: String(row.service_name),
    category: String(row.category),
    clientName: String(row.client_name),
    clientEmail: String(row.client_email),
    clientPhone: String(row.client_phone || ""),
    addOns,
    membershipPlan:
      (row.membership_plan as "none" | "monthly" | "annual") || "none",
    basePrice: Number(row.base_price || 0),
    totalPrice: Number(row.total_price || 0),
    status: (row.status as DocumentOrderStatus) || "Generated",
    inputs,
    documentTitle: String(row.document_title),
    documentBody: String(row.document_body),
  };
}

export async function createDocumentOrder(params: {
  serviceId: string;
  serviceName: string;
  category: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  addOns: string[];
  membershipPlan: "none" | "monthly" | "annual";
  basePrice: number;
  totalPrice: number;
  status: DocumentOrderStatus;
  inputs: Record<string, string>;
  documentTitle: string;
  documentBody: string;
}): Promise<DocumentOrderRecord> {
  const db = await getDb();
  const id = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  await db.executeRun(
    `INSERT INTO document_orders (
      id, created_at, service_id, service_name, category,
      client_name, client_email, client_phone, add_ons, membership_plan,
      base_price, total_price, status, inputs_json, document_title, document_body
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      now,
      params.serviceId,
      params.serviceName,
      params.category,
      params.clientName.trim(),
      params.clientEmail.trim(),
      (params.clientPhone || "").trim(),
      JSON.stringify(params.addOns || []),
      params.membershipPlan || "none",
      params.basePrice,
      params.totalPrice,
      params.status,
      JSON.stringify(params.inputs || {}),
      params.documentTitle,
      params.documentBody,
    ]
  );

  const saved = await getDocumentOrderById(id);
  return saved!;
}

export async function getDocumentOrders(): Promise<DocumentOrderRecord[]> {
  const db = await getDb();
  const rows = await db.execute(
    "SELECT * FROM document_orders ORDER BY datetime(created_at) DESC"
  );
  return rows.map(rowToDocumentOrder);
}

export async function getDocumentOrderById(
  id: string
): Promise<DocumentOrderRecord | null> {
  const db = await getDb();
  const rows = await db.execute("SELECT * FROM document_orders WHERE id = ?", [
    id,
  ]);
  if (rows.length === 0) return null;
  return rowToDocumentOrder(rows[0]);
}

export async function updateDocumentOrderStatus(
  id: string,
  status: DocumentOrderStatus
): Promise<DocumentOrderRecord | null> {
  const db = await getDb();
  const res = await db.executeRun(
    "UPDATE document_orders SET status = ? WHERE id = ?",
    [status, id]
  );
  if (res.changes === 0) return null;
  return getDocumentOrderById(id);
}

export async function deleteDocumentOrderById(id: string): Promise<boolean> {
  const db = await getDb();
  const res = await db.executeRun("DELETE FROM document_orders WHERE id = ?", [
    id,
  ]);
  return res.changes > 0;
}

export async function getPortalUserByEmail(email: string): Promise<{
  user: PortalUserRecord;
  passwordHash: string;
} | null> {
  const db = await getDb();
  const normalized = email.trim().toLowerCase();
  const rows = await db.execute(
    "SELECT * FROM portal_users WHERE LOWER(email) = ? LIMIT 1",
    [normalized]
  );
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    user: {
      id: String(r.id),
      email: String(r.email),
      fullName: String(r.full_name),
      role: (r.role as UserRole) || "client",
      createdAt: String(r.created_at),
    },
    passwordHash: String(r.password_hash),
  };
}

export async function upsertPortalUser(params: {
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
}): Promise<PortalUserRecord> {
  const db = await getDb();
  const normalized = params.email.trim().toLowerCase();
  const existing = await getPortalUserByEmail(normalized);
  const now = new Date().toISOString();

  if (existing) {
    await db.executeRun(
      `UPDATE portal_users SET full_name = ?, password_hash = ?, role = ? WHERE id = ?`,
      [params.fullName.trim(), params.passwordHash, params.role, existing.user.id]
    );
    return {
      ...existing.user,
      fullName: params.fullName.trim(),
      role: params.role,
    };
  }

  const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await db.executeRun(
    `INSERT INTO portal_users (id, email, full_name, password_hash, role, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, normalized, params.fullName.trim(), params.passwordHash, params.role, now]
  );

  return {
    id,
    email: normalized,
    fullName: params.fullName.trim(),
    role: params.role,
    createdAt: now,
  };
}

export async function getAllPortalUsers(): Promise<PortalUserRecord[]> {
  const db = await getDb();
  const rows = await db.execute(
    "SELECT id, email, full_name, role, created_at FROM portal_users ORDER BY datetime(created_at) DESC"
  );
  return rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    fullName: String(r.full_name),
    role: (r.role as UserRole) || "client",
    createdAt: String(r.created_at),
  }));
}

export async function deletePortalUserById(id: string): Promise<boolean> {
  const db = await getDb();
  const res = await db.executeRun("DELETE FROM portal_users WHERE id = ?", [id]);
  return res.changes > 0;
}

export async function getClientPortalRecords(clientEmail: string): Promise<{
  orders: DocumentOrderRecord[];
  appointments: AppointmentRecord[];
  engagements: EngagementCommitmentRecord[];
}> {
  const db = await getDb();
  const normalized = clientEmail.trim().toLowerCase();
  const [orderRows, apptRows, engRows] = await Promise.all([
    db.execute(
      "SELECT * FROM document_orders WHERE LOWER(client_email) = ? ORDER BY datetime(created_at) DESC",
      [normalized]
    ),
    db.execute(
      "SELECT * FROM appointments WHERE LOWER(email) = ? ORDER BY date_iso DESC, start_time DESC",
      [normalized]
    ),
    db.execute(
      "SELECT * FROM engagement_commitments WHERE LOWER(client_email) = ? ORDER BY datetime(created_at) DESC",
      [normalized]
    ),
  ]);

  return {
    orders: orderRows.map(rowToDocumentOrder),
    appointments: apptRows.map(rowToAppointment),
    engagements: engRows.map(rowToEngagementCommitment),
  };
}

function rowToEngagementCommitment(
  row: Record<string, unknown>
): EngagementCommitmentRecord {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    trackId: String(row.track_id),
    scenarioId: String(row.scenario_id),
    serviceTitle: String(row.service_title),
    billingBasis: String(row.billing_basis),
    clientName: String(row.client_name),
    clientEmail: String(row.client_email),
    clientPhone: String(row.client_phone || ""),
    businessName: String(row.business_name || ""),
    opposingParty: String(row.opposing_party || "N/A"),
    state: String(row.state || "Texas"),
    matterSummary: String(row.matter_summary || ""),
    baseFee: Number(row.base_fee || 0),
    rushRequested: Boolean(Number(row.rush_requested)),
    rushSurcharge: Number(row.rush_surcharge || 0),
    selfServeCreditApplied: Number(row.self_serve_credit || 0),
    creditedOrderId:
      typeof row.credited_order_id === "string" && row.credited_order_id.length > 0
        ? row.credited_order_id
        : undefined,
    agreedFee: Number(row.agreed_fee || 0),
    deliverables: String(row.deliverables || ""),
    turnaroundAndRevisions: String(row.turnaround_revisions || ""),
    electronicSignature: String(row.electronic_signature || ""),
    status:
      (row.status as EngagementStatus) || "Accepted — Pending Conflict Check",
  };
}

export async function findEligible14DaySelfServeOrder(params: {
  clientEmail: string;
  explicitOrderId?: string;
}): Promise<{ orderId: string; creditAmount: number } | null> {
  const db = await getDb();
  const cutoffIso = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const normalizedEmail = params.clientEmail.trim().toLowerCase();

  // Check already-credited order IDs so a single order isn't double-credited
  const usedRows = await db.execute(
    "SELECT credited_order_id FROM engagement_commitments WHERE credited_order_id IS NOT NULL"
  );
  const usedIds = new Set(
    usedRows.map((r) => String(r.credited_order_id || "")).filter(Boolean)
  );

  if (params.explicitOrderId?.trim()) {
    const oid = params.explicitOrderId.trim();
    if (!usedIds.has(oid)) {
      const rows = await db.execute(
        "SELECT id, base_price, total_price, created_at, client_email FROM document_orders WHERE id = ? LIMIT 1",
        [oid]
      );
      if (
        rows.length > 0 &&
        String(rows[0].created_at) >= cutoffIso &&
        String(rows[0].client_email || "").trim().toLowerCase() === normalizedEmail
      ) {
        const amt = Number(rows[0].base_price || rows[0].total_price || 0);
        if (amt > 0) return { orderId: oid, creditAmount: amt };
      }
    }
  }

  const recentRows = await db.execute(
    "SELECT id, base_price, total_price, created_at FROM document_orders WHERE LOWER(client_email) = ? AND created_at >= ? ORDER BY datetime(created_at) DESC",
    [normalizedEmail, cutoffIso]
  );
  for (const r of recentRows) {
    const oid = String(r.id);
    if (!usedIds.has(oid)) {
      const amt = Number(r.base_price || r.total_price || 0);
      if (amt > 0) return { orderId: oid, creditAmount: amt };
    }
  }
  return null;
}

export async function createEngagementCommitment(params: {
  trackId: string;
  scenarioId: string;
  serviceTitle: string;
  billingBasis: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  businessName?: string;
  opposingParty?: string;
  state?: string;
  matterSummary?: string;
  baseFee: number;
  rushRequested: boolean;
  rushSurcharge: number;
  selfServeCreditApplied: number;
  creditedOrderId?: string;
  agreedFee: number;
  deliverables: string;
  turnaroundAndRevisions: string;
  electronicSignature: string;
}): Promise<EngagementCommitmentRecord> {
  const db = await getDb();
  const id = `eng_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  await db.executeRun(
    `INSERT INTO engagement_commitments (
      id, created_at, track_id, scenario_id, service_title, billing_basis,
      client_name, client_email, client_phone, business_name, opposing_party,
      state, matter_summary, base_fee, rush_requested, rush_surcharge,
      self_serve_credit, credited_order_id, agreed_fee, deliverables,
      turnaround_revisions, electronic_signature, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      now,
      params.trackId,
      params.scenarioId,
      params.serviceTitle,
      params.billingBasis,
      params.clientName.trim(),
      params.clientEmail.trim(),
      params.clientPhone.trim(),
      (params.businessName || "").trim(),
      (params.opposingParty || "N/A").trim(),
      (params.state || "Texas").trim(),
      (params.matterSummary || "").trim(),
      params.baseFee,
      params.rushRequested ? 1 : 0,
      params.rushSurcharge,
      params.selfServeCreditApplied,
      params.creditedOrderId || null,
      params.agreedFee,
      params.deliverables,
      params.turnaroundAndRevisions,
      params.electronicSignature.trim(),
      "Accepted — Pending Conflict Check",
    ]
  );

  return (await getEngagementCommitmentById(id))!;
}

export async function getEngagementCommitments(): Promise<
  EngagementCommitmentRecord[]
> {
  const db = await getDb();
  const rows = await db.execute(
    "SELECT * FROM engagement_commitments ORDER BY datetime(created_at) DESC"
  );
  return rows.map(rowToEngagementCommitment);
}

export async function getEngagementCommitmentById(
  id: string
): Promise<EngagementCommitmentRecord | null> {
  const db = await getDb();
  const rows = await db.execute(
    "SELECT * FROM engagement_commitments WHERE id = ?",
    [id]
  );
  if (rows.length === 0) return null;
  return rowToEngagementCommitment(rows[0]);
}

export async function updateEngagementCommitmentStatus(
  id: string,
  status: EngagementStatus
): Promise<EngagementCommitmentRecord | null> {
  const db = await getDb();
  const res = await db.executeRun(
    "UPDATE engagement_commitments SET status = ? WHERE id = ?",
    [status, id]
  );
  if (res.changes === 0) return null;
  return getEngagementCommitmentById(id);
}

export async function deleteEngagementCommitmentById(
  id: string
): Promise<boolean> {
  const db = await getDb();
  const res = await db.executeRun(
    "DELETE FROM engagement_commitments WHERE id = ?",
    [id]
  );
  return res.changes > 0;
}
