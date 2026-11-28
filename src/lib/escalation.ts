import { IntakeData, PriorityLevel } from "./types";

interface EscalationPattern {
  label: string;
  regex: RegExp;
}

const ESCALATION_PATTERNS: EscalationPattern[] = [
  {
    label: "Lawsuit / Being Sued",
    regex: /\b(lawsuit|lawsuits|sued|suing|sue me|sue them|being sued|filed suit)\b/i,
  },
  {
    label: "Litigation",
    regex: /\b(litigation|litigate|civil action|complaint served|summons|subpoena)\b/i,
  },
  {
    label: "Court Hearing",
    regex: /\b(court hearing|court date|hearing date|trial|judge|appearance in court|motion)\b/i,
  },
  {
    label: "Contract Dispute",
    regex: /\b(contract dispute|breach of contract|breached|broke the contract|violated the agreement|refusing to pay|defaulted on)\b/i,
  },
  {
    label: "Probate / Estate Dispute",
    regex: /\b(probate dispute|contesting a will|contest the will|estate conflict|estate dispute|fighting over inheritance|executor misconduct|undue influence)\b/i,
  },
  {
    label: "Fraud / Theft / Fiduciary Breach",
    regex: /\b(fraud|defrauded|scammed|embezzlement|embezzled|misrepresentation|forged|forgery|stole|stolen|taking money|siphoning|fiduciary)\b/i,
  },
  {
    label: "Business Partner Dispute",
    regex: /\b(partner dispute|business partner|co-founder dispute|locked me out|shareholder dispute|member dispute|deadlock|buyout fight)\b/i,
  },
  {
    label: "Real Estate Conflict",
    regex: /\b(real estate conflict|property dispute|boundary dispute|title dispute|quiet title|eviction|earnest money dispute|commercial lease dispute)\b/i,
  },
  {
    label: "Legal Deadline",
    regex: /\b(deadline|statute of limitations|days to respond|must respond by|urgent deadline|time-sensitive|within \d+ days)\b/i,
  },
  {
    label: "Legal Notice / Demand Letter",
    regex: /\b(legal notice|demand letter|cease and desist|notice of default|served with|official notice)\b/i,
  },
  {
    label: "Government Investigation",
    regex: /\b(government investigation|investigation|investigated by|regulatory inquiry|sec |ftc |doj |attorney general|state agency notice|civil investigative demand)\b/i,
  },
];

const HIGH_PRIORITY_PATTERNS = [
  /\b(dispute|conflict|litigation|lawsuit|breach|stole|stolen|fraud|commercial transaction|acquisition|merger|asset purchase|commercial lease|contested)\b/i,
];

const MEDIUM_PRIORITY_PATTERNS = [
  /\b(llc|corporation|s-corp|c-corp|business formation|start a business|incorporate|operating agreement|asset protection|estate plan|will|trust|power of attorney|probate|contract review|draft a contract|agreement|real estate|closing|deed|property|trademark|copyright|employment|contractor)\b/i,
];

/**
 * Redacts accidental sensitive PII (Social Security Numbers, 16-digit payment card numbers)
 * before persisting chat transcripts or sending to external LLM APIs.
 */
export function sanitizeSensitivePii(input: string): {
  sanitizedText: string;
  piiRedacted: boolean;
} {
  let redacted = false;
  // SSN pattern XXX-XX-XXXX
  let text = input.replace(/\b\d{3}-\d{2}-\d{4}\b/g, () => {
    redacted = true;
    return "[REDACTED-SSN]";
  });
  // 15-16 digit credit/debit card pattern
  text = text.replace(/\b(?:\d[ -]*?){15,16}\b/g, () => {
    redacted = true;
    return "[REDACTED-ACCOUNT]";
  });
  return { sanitizedText: text, piiRedacted: redacted };
}

export function analyzeEscalationAndPriority(
  textToScan: string,
  existingIntake?: IntakeData,
  previouslyEscalated = false,
  previousReasons: string[] = []
): {
  escalated: boolean;
  escalationReasons: string[];
  priority: PriorityLevel;
} {
  const matchedReasons = new Set<string>(previousReasons);

  for (const item of ESCALATION_PATTERNS) {
    if (item.regex.test(textToScan)) {
      matchedReasons.add(item.label);
    }
  }

  const escalated = previouslyEscalated || matchedReasons.size > 0;
  const combinedContext = `${textToScan} ${existingIntake?.matterType || ""} ${
    existingIntake?.summary || ""
  }`;

  let priority: PriorityLevel = "LOW";

  if (
    escalated ||
    HIGH_PRIORITY_PATTERNS.some((rx) => rx.test(combinedContext))
  ) {
    priority = "HIGH";
  } else if (MEDIUM_PRIORITY_PATTERNS.some((rx) => rx.test(combinedContext))) {
    priority = "MEDIUM";
  }

  return {
    escalated,
    escalationReasons: Array.from(matchedReasons),
    priority,
  };
}

export function inferMatterCategory(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/\b(partner|stole|stolen|fiduciary|business dispute|civil dispute|lawsuit|sued|litigation|fraud)\b/.test(lower)) {
    return "Business / Civil Dispute";
  }
  if (/\b(breach of contract|contract dispute|demand letter)\b/.test(lower)) {
    return "Contract Dispute";
  }
  if (/\b(llc|corporation|s-corp|c-corp|business formation|incorporate|start a business|startup|entity|operating agreement)\b/.test(lower)) {
    return "Business & Entity Formation";
  }
  if (/\b(trademark|copyright|trade secret|intellectual property|brand name|ip assignment)\b/.test(lower)) {
    return "Intellectual Property Basics";
  }
  if (/\b(employee|independent contractor|1099|w-2|handbook|employment|hiring|non-compete)\b/.test(lower)) {
    return "Employment & Workplace Law";
  }
  if (/\b(commercial transaction|asset purchase|buy a business|sell my business|commercial lease|joint venture)\b/.test(lower)) {
    return "Commercial Transactions";
  }
  if (/\b(contract|agreement|nda|msa|vendor|sign this)\b/.test(lower)) {
    return "Contracts & Agreements";
  }
  if (/\b(asset protection|protect my assets|holding company|liability shield)\b/.test(lower)) {
    return "Asset Protection";
  }
  if (/\b(probate|deceased|passed away|executor|estate administration|contest.*will)\b/.test(lower)) {
    return /\b(contest|dispute|fight|conflict)\b/.test(lower)
      ? "Probate Dispute"
      : "Probate";
  }
  if (/\b(will|trust|estate plan|power of attorney|beneficiar|healthcare directive)\b/.test(lower)) {
    return "Estate Planning, Wills & Trusts";
  }
  if (/\b(real estate|property|closing|title|deed|landlord|tenant|earnest money)\b/.test(lower)) {
    return /\b(dispute|conflict|eviction|quiet title)\b/.test(lower)
      ? "Real Estate Dispute"
      : "Real Estate Matters";
  }
  return undefined;
}
