import { EGOSA_SYSTEM_PROMPT, FIRM_INFO } from "./knowledge";
import { analyzeEscalationAndPriority, inferMatterCategory } from "./escalation";
import { mergeIntake } from "./lead-store";
import { getNormalizedOpenRouterKey } from "./modelTiers";
import { ChatMessage, IntakeData, PriorityLevel } from "./types";

interface StructuredAiResult {
  reply: string;
  provider: string;
  mode: "education" | "intake" | "escalation";
  escalated: boolean;
  escalationReasons: string[];
  priority: PriorityLevel;
  readyToForward: boolean;
  suggestBooking: boolean;
  extractedIntake: IntakeData;
}

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware",
  "Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky",
  "Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi",
  "Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico",
  "New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania",
  "Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont",
  "Virginia","Washington","West Virginia","Wisconsin","Wyoming","District of Columbia",
];

const STATE_ABBR_MAP: Record<string, string> = {
  AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",
  CT:"Connecticut",DE:"Delaware",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",
  IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",
  ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",
  MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",
  NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",
  OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",
  SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",
  WA:"Washington",WV:"Wisconsin",WI:"Wisconsin",WY:"Wyoming",DC:"District of Columbia",
};

export function getConfiguredProviderInfo() {
  if (process.env.GROQ_API_KEY) {
    return {
      active: "Groq Cloud (Open-Source GPT-OSS 120B)",
      mode: "llm",
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    };
  }
  if (process.env.GEMINI_API_KEY) {
    return {
      active: "Google Gemini (Free Tier)",
      mode: "llm",
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    };
  }
  if (process.env.OPENROUTER_API_KEY) {
    return {
      active: "OpenRouter (Open-Source Free Tier)",
      mode: "llm",
      model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
    };
  }
  if (process.env.OLLAMA_BASE_URL) {
    return {
      active: "Ollama (Self-Hosted Open-Source)",
      mode: "llm",
      model: process.env.OLLAMA_MODEL || "llama3.2",
    };
  }
  return {
    active: "Built-in Egosa Education, Intake & Escalation Engine",
    mode: "builtin",
    model: "egosa-guided-v2",
  };
}

function isPurelyEducationalQuestion(userMessage: string, intake: IntakeData): boolean {
  const lower = userMsgNormalize(userMessage);
  const hasPersonalNeedCue =
    /\b(i want to schedule|book a consultation|hire a lawyer|my partner|suing me|sent me a|help me draft|review my|i need a lawyer|connect me|forward my)\b/i.test(
      lower
    );
  if (hasPersonalNeedCue) return false;
  if (intake.clientName || intake.email || intake.phone) return false;

  const looksConceptual =
    /\b(what is|what's|what are|how does|how do|difference between|do i need|should i form|why form|can a lawyer|explain|pros and cons|basics)\b/i.test(
      lower
    ) || lower.endsWith("?");

  return looksConceptual;
}

function userMsgNormalize(s: string) {
  return s.trim().toLowerCase();
}

function extractHeuristicFields(
  userMessage: string,
  lastAssistantMessage: string,
  current: IntakeData
): IntakeData {
  const next: IntakeData = { ...current };
  const trimmed = userMessage.trim();

  const emailMatch = trimmed.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) next.email = emailMatch[0];

  const phoneMatch = trimmed.match(
    /(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}/
  );
  if (phoneMatch) next.phone = phoneMatch[0];

  if (!next.matterType) {
    const cat = inferMatterCategory(trimmed);
    if (cat) next.matterType = cat;
  }

  if (!next.state) {
    for (const st of US_STATES) {
      const rx = new RegExp(`\\b${st}\\b`, "i");
      if (rx.test(trimmed)) {
        next.state = st;
        break;
      }
    }
    if (!next.state && /state|located|where/i.test(lastAssistantMessage)) {
      const upperTokens = trimmed.replace(/[^a-zA-Z\s]/g, " ").split(/\s+/);
      for (const tok of upperTokens) {
        const abbr = STATE_ABBR_MAP[tok.toUpperCase()];
        if (abbr) {
          next.state = abbr;
          break;
        }
      }
    }
  }

  const lastLower = lastAssistantMessage.toLowerCase();

  if (!next.clientName) {
    const explicitName = trimmed.match(
      /(?:my name is|i am|i'm|this is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-zA-Z'-]+){0,3})/i
    );
    if (
      explicitName &&
      !/looking|wondering|calling|being|sued|trying|starting|asking|planning/i.test(
        explicitName[1]
      )
    ) {
      next.clientName = explicitName[1].trim();
    } else if (
      /full name|your name/i.test(lastLower) &&
      trimmed.length >= 2 &&
      trimmed.length <= 60 &&
      !trimmed.includes("@") &&
      !trimmed.includes("?")
    ) {
      next.clientName = trimmed;
    }
  }

  if (
    !next.opposingParty &&
    /opposing party|other party|counterparty|conflict check/i.test(lastLower) &&
    trimmed.length <= 90 &&
    !trimmed.includes("?")
  ) {
    next.opposingParty = /^(none|n\/a|no|not sure|unknown)$/i.test(trimmed)
      ? "N/A"
      : trimmed;
  }

  if (
    !next.businessName &&
    /business name|name of your business|company name/i.test(lastLower) &&
    trimmed.length <= 80 &&
    !trimmed.includes("?")
  ) {
    next.businessName = /^(none|n\/a|no|not yet|personal|don't have one)$/i.test(trimmed)
      ? "N/A"
      : trimmed;
  }

  if (
    !next.urgency &&
    (/how urgent|timeline|deadline|time-sensitive|when do you need/i.test(lastLower) ||
      /\b(urgent|asap|immediately|this week|next week|within \d+ days|no rush|flexible)\b/i.test(
        trimmed
      ))
  ) {
    if (/how urgent|timeline|deadline/i.test(lastLower) && !trimmed.includes("?")) {
      next.urgency = trimmed;
    } else {
      const urgMatch = trimmed.match(
        /\b(urgent|asap|immediately|within \d+ days|this week|next month|flexible)\b/i
      );
      if (urgMatch) next.urgency = urgMatch[0];
    }
  }

  if (
    !next.preferredContactMethod &&
    /preferred contact method|method of contact|email, phone, or text|email, phone call, or text/i.test(
      lastLower
    )
  ) {
    if (/\b(phone|call)\b/i.test(trimmed)) next.preferredContactMethod = "Phone";
    else if (/\b(text|sms)\b/i.test(trimmed)) next.preferredContactMethod = "Text Message";
    else if (/\b(email)\b/i.test(trimmed)) next.preferredContactMethod = "Email";
    else if (trimmed.length <= 40) next.preferredContactMethod = trimmed;
  }

  if (
    !next.preferredConsultationTime &&
    /preferred consultation time|days or times|best time|morning or afternoon/i.test(lastLower) &&
    !trimmed.includes("?")
  ) {
    next.preferredConsultationTime = trimmed;
  }

  if (
    !next.summary &&
    trimmed.length > 18 &&
    !trimmed.includes("@") &&
    !isPurelyEducationalQuestion(trimmed, current)
  ) {
    next.summary = trimmed.slice(0, 280);
  }

  if (!next.businessOrPersonal) {
    if (/\b(llc|corporation|business|company|startup|partner|commercial|vendor|investor|1099|trademark)\b/i.test(trimmed)) {
      next.businessOrPersonal = "Business";
    } else if (/\b(will|trust|family|probate|personal|spouse|children|inheritance)\b/i.test(trimmed)) {
      next.businessOrPersonal = "Personal";
    }
  }

  return next;
}

function formatIntakeSummaryBlock(intake: IntakeData): string {
  return [
    `Client Name: ${intake.clientName || "Provided during consultation"}`,
    `Email: ${intake.email || "Not provided"}`,
    `Phone: ${intake.phone || "Not provided"}`,
    `Business Name: ${intake.businessName || "N/A"}`,
    `Opposing Party (Conflict Check): ${intake.opposingParty || "N/A"}`,
    `State: ${intake.state || "Not specified"}`,
    `Matter Type: ${intake.matterType || "General Legal Consultation"}`,
    `Summary: ${intake.summary || "Prospective client seeking legal consultation"}`,
    `Urgency: ${intake.urgency || "Standard"}`,
    `Preferred Contact Method: ${intake.preferredContactMethod || "Email / Phone"}`,
    `Preferred Consultation Time: ${intake.preferredConsultationTime || "Next available"}`,
  ].join("\n");
}

function isIntakeComplete(intake: IntakeData): boolean {
  return Boolean(
    intake.clientName &&
      (intake.email || intake.phone) &&
      intake.state &&
      intake.matterType &&
      intake.urgency &&
      intake.preferredContactMethod &&
      intake.preferredConsultationTime
  );
}

function getNextSingleQuestion(intake: IntakeData, escalated: boolean): string {
  if (!intake.matterType) {
    return "Could you share a brief overview of the legal matter you're looking for help with (such as business formation, contracts, real estate, estate planning, probate, or a dispute)?";
  }
  if (!intake.summary) {
    return `Could you briefly describe your ${intake.matterType.toLowerCase()} situation or goal so our attorneys have helpful context?`;
  }
  if (!intake.urgency) {
    return "How urgent is this matter—are you working against any upcoming deadlines or target dates?";
  }
  if (
    (escalated || /dispute/i.test(intake.matterType)) &&
    !intake.opposingParty
  ) {
    return "For our firm's preliminary conflict-of-interest check, what is the name of the opposing party or business involved (or 'N/A' if none)?";
  }
  if (!intake.clientName) {
    return "So I can prepare your consultation summary for our team, may I have your full name?";
  }
  if (!intake.email) {
    return `Thank you, ${intake.clientName.split(" ")[0]}. What is the best email address to reach you?`;
  }
  if (!intake.phone) {
    return "And what is the best phone number for our intake team to have on file?";
  }
  if (!intake.state) {
    return "Which state is this legal matter located in?";
  }
  if (intake.businessOrPersonal === "Business" && !intake.businessName) {
    return "What is the name of your business (or 'N/A' if you have not formed it yet)?";
  }
  if (!intake.preferredContactMethod) {
    return "What is your preferred method of contact—email, phone call, or text message?";
  }
  if (!intake.preferredConsultationTime) {
    return "Finally, what days or times generally work best for your consultation with Egosa Legal PLLC?";
  }
  return "Would you like me to forward this information to Egosa Legal PLLC so a member of the firm can contact you?";
}

function runBuiltinEngine(
  messages: ChatMessage[],
  existingIntake: IntakeData,
  previouslyEscalated: boolean,
  previousReasons: string[],
  piiRedacted: boolean
): StructuredAiResult {
  const userMsg = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const prevAssistant =
    messages.length >= 2
      ? [...messages]
          .slice(0, -1)
          .reverse()
          .find((m) => m.role === "assistant")?.content || ""
      : "";

  const updatedIntake = extractHeuristicFields(userMsg, prevAssistant, existingIntake);
  const esc = analyzeEscalationAndPriority(
    userMsg,
    updatedIntake,
    previouslyEscalated,
    previousReasons
  );

  const newlyEscalated = esc.escalated && !previouslyEscalated;
  const piiNotice = piiRedacted
    ? "For your privacy and security, I automatically redacted sensitive identification/account numbers. Please avoid sharing Social Security or financial account numbers before a formal engagement agreement is signed."
    : "";

  // Confirmation of forwarding
  if (
    /forward this information to egosa legal/i.test(prevAssistant) &&
    /\b(yes|yeah|sure|please|go ahead|confirm|send it|forward|ok|okay)\b/i.test(userMsg)
  ) {
    return {
      reply: [
        piiNotice,
        "Thank you! I have logged and forwarded your intake summary to Egosa Legal PLLC so a member of our firm can reach out via your preferred contact method. You can also choose an appointment time directly using the Schedule Consultation button below.",
      ]
        .filter(Boolean)
        .join("\n\n"),
      provider: "Built-in Egosa Guided Engine",
      mode: esc.escalated ? "escalation" : "intake",
      escalated: esc.escalated,
      escalationReasons: esc.escalationReasons,
      priority: esc.priority,
      readyToForward: true,
      suggestBooking: true,
      extractedIntake: updatedIntake,
    };
  }

  const lower = userMsg.toLowerCase();

  // Check if newly escalated (e.g. partner stole money, lawsuit, demand letter)
  if (newlyEscalated) {
    const partnerTheftCue = /\b(partner|stole|stolen|embezzl|fiduciary)\b/i.test(userMsg);
    const contextIntro = partnerTheftCue
      ? "Disputes involving business partners or company funds can implicate contract rights, fiduciary duties, and business governance rules, and the appropriate steps depend heavily on the governing documents and specific facts."
      : "Matters involving active disputes, notices, or legal deadlines require careful evaluation of the specific documents and timeline.";

    const parts = [
      piiNotice,
      contextIntro,
      "This matter may require legal analysis by an attorney. I recommend scheduling a consultation with Egosa Legal PLLC as soon as possible.",
      FIRM_INFO.disclaimer,
      getNextSingleQuestion(updatedIntake, true),
    ].filter(Boolean);

    return {
      reply: parts.join("\n\n"),
      provider: "Built-in Egosa Guided Engine",
      mode: "escalation",
      escalated: true,
      escalationReasons: esc.escalationReasons,
      priority: "HIGH",
      readyToForward: false,
      suggestBooking: true,
      extractedIntake: updatedIntake,
    };
  }

  // Check General Legal Education Topic Match
  const matchedTopic = FIRM_INFO.educationTopics.find((t) =>
    t.keywords.some((kw) => lower.includes(kw))
  );

  if (!esc.escalated && matchedTopic && isPurelyEducationalQuestion(userMsg, existingIntake)) {
    const parts = [
      piiNotice,
      matchedTopic.explanation,
      matchedTopic.practicalExample,
      FIRM_INFO.disclaimer,
      `Would you like to explore another question about ${matchedTopic.category.toLowerCase()}, or would you like to discuss scheduling a consultation with Egosa Legal PLLC for your specific goals?`,
    ].filter(Boolean);

    return {
      reply: parts.join("\n\n"),
      provider: "Built-in Egosa Education Engine",
      mode: "education",
      escalated: false,
      escalationReasons: [],
      priority: esc.priority,
      readyToForward: false,
      suggestBooking: true,
      extractedIntake: updatedIntake,
    };
  }

  // Check Firm location / contact / pricing FAQ
  if (/\b(where are you located|san antonio|contact email|billing|office hours|address|pricing|how much|flat fee|self-serve|create a document)\b/i.test(lower)) {
    return {
      reply: [
        piiNotice,
        "Egosa Legal PLLC's principal office is in San Antonio, Texas, and consultations are scheduled by appointment. You can generate instant Texas legal documents in our Self-Serve Document Studio at /documents ($49–$299), review self-serve pricing at /pricing, or receive an automated scope & fee proposal tailored to your specific legal matter when you are ready to retain our firm at /engage (or reach us at contact@egosalegal.com).",
        "How may I help with your legal question or consultation today?",
      ]
        .filter(Boolean)
        .join("\n\n"),
      provider: "Egosa Legal Assistant",
      mode: "education",
      escalated: esc.escalated,
      escalationReasons: esc.escalationReasons,
      priority: esc.priority,
      readyToForward: false,
      suggestBooking: true,
      extractedIntake: updatedIntake,
    };
  }

  // Out-of-scope check
  const outOfScopeMatch = lower.match(
    /\b(criminal|felony|misdemeanor|arrested|dui|immigration|visa|green card|asylum|divorce|child custody|bankruptcy|workers comp)\b/
  );

  const parts: string[] = [];
  if (piiNotice) parts.push(piiNotice);

  if (outOfScopeMatch) {
    parts.push(
      `Thank you for reaching out. Egosa Legal PLLC focuses on Business Law, LLCs & Corporations, Contracts, Real Estate, Asset Protection, Estate Planning, Probate, and Civil Disputes rather than ${outOfScopeMatch[0]} law.`
    );
    parts.push(
      "If your inquiry also touches a business, contract, property, or estate matter—or if you would still like our intake team to take a message—could you share a brief note on how we might help?"
    );
    return {
      reply: parts.join("\n\n"),
      provider: "Built-in Egosa Guided Engine",
      mode: "intake",
      escalated: esc.escalated,
      escalationReasons: esc.escalationReasons,
      priority: "LOW",
      readyToForward: false,
      suggestBooking: false,
      extractedIntake: updatedIntake,
    };
  }

  if (matchedTopic && messages.length <= 3) {
    parts.push(matchedTopic.explanation);
    parts.push(FIRM_INFO.disclaimer);
  } else if (
    /\b(should i|can i sue|do i have a case|will i win|is this legal|draft a|write me a contract)\b/i.test(
      userMsg
    )
  ) {
    parts.push(
      "Evaluating specific legal rights, drafting binding clauses, or assessing potential outcomes depends on the exact documents and facts involved and requires review by a licensed attorney."
    );
    parts.push(FIRM_INFO.disclaimer);
  }

  if (isIntakeComplete(updatedIntake)) {
    parts.push(
      `Thank you for sharing those details. Here is your preliminary intake summary for Egosa Legal PLLC:\n\n${formatIntakeSummaryBlock(
        updatedIntake
      )}\n\nWould you like me to forward this information to Egosa Legal PLLC so a member of the firm can contact you?`
    );
    return {
      reply: parts.join("\n\n"),
      provider: "Built-in Egosa Guided Engine",
      mode: esc.escalated ? "escalation" : "intake",
      escalated: esc.escalated,
      escalationReasons: esc.escalationReasons,
      priority: esc.priority,
      readyToForward: true,
      suggestBooking: true,
      extractedIntake: updatedIntake,
    };
  }

  parts.push(getNextSingleQuestion(updatedIntake, esc.escalated));

  return {
    reply: parts.join("\n\n"),
    provider: "Built-in Egosa Guided Engine",
    mode: esc.escalated ? "escalation" : "intake",
    escalated: esc.escalated,
    escalationReasons: esc.escalationReasons,
    priority: esc.priority,
    readyToForward: false,
    suggestBooking: esc.escalated || Boolean(updatedIntake.clientName && updatedIntake.email),
    extractedIntake: updatedIntake,
  };
}

function parseJsonSafely(raw: string): Record<string, unknown> | null {
  try {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = raw.indexOf("{");
    const lastBrace = raw.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(raw.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callOpenAiCompatible(params: {
  url: string;
  apiKey?: string;
  model: string;
  providerLabel: string;
  messages: ChatMessage[];
  existingIntake: IntakeData;
  extraHeaders?: Record<string, string>;
}): Promise<Record<string, unknown> | null> {
  const contextNote = `CURRENT EXTRACTED INTAKE STATE (do not re-ask fields already filled): ${JSON.stringify(
    params.existingIntake
  )}`;

  const apiMessages = [
    { role: "system", content: `${EGOSA_SYSTEM_PROMPT}\n\n${contextNote}` },
    ...params.messages.slice(-14).map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(params.extraHeaders || {}),
  };
  if (params.apiKey) headers["Authorization"] = `Bearer ${params.apiKey}`;

  const res = await fetch(params.url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: params.model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: apiMessages,
    }),
    signal: AbortSignal.timeout(8_000),
  });

  if (!res.ok) throw new Error(`${params.providerLabel} error ${res.status}`);
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") return null;
  return parseJsonSafely(content);
}

async function callGeminiApi(
  messages: ChatMessage[],
  existingIntake: IntakeData
): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.GEMINI_API_KEY!;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contextNote = `CURRENT EXTRACTED INTAKE STATE (do not re-ask fields already filled): ${JSON.stringify(
    existingIntake
  )}`;

  const contents = messages.slice(-14).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: `${EGOSA_SYSTEM_PROMPT}\n\n${contextNote}` }],
      },
      contents,
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(8_000),
  });

  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== "string") return null;
  return parseJsonSafely(text);
}

export async function generateAssistantResponse(params: {
  messages: ChatMessage[];
  existingIntake: IntakeData;
  previouslyEscalated: boolean;
  previousReasons: string[];
  piiRedacted?: boolean;
}): Promise<StructuredAiResult> {
  const {
    messages,
    existingIntake,
    previouslyEscalated,
    previousReasons,
    piiRedacted = false,
  } = params;
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const prevAssistant =
    messages.length >= 2
      ? [...messages]
          .slice(0, -1)
          .reverse()
          .find((m) => m.role === "assistant")?.content || ""
      : "";

  const heuristicIntake = extractHeuristicFields(lastUserMsg, prevAssistant, existingIntake);
  const safetyNet = analyzeEscalationAndPriority(
    lastUserMsg,
    heuristicIntake,
    previouslyEscalated,
    previousReasons
  );

  let llmJson: Record<string, unknown> | null = null;
  let usedProvider = "";

  const openRouterKey = getNormalizedOpenRouterKey();

  try {
    if (process.env.GROQ_API_KEY) {
      try {
        usedProvider = "Egosa Legal Assistant";
        llmJson = await callOpenAiCompatible({
          url: "https://api.groq.com/openai/v1/chat/completions",
          apiKey: process.env.GROQ_API_KEY,
          model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
          providerLabel: "Groq",
          messages,
          existingIntake: heuristicIntake,
        });
      } catch {
        // Automatic fast failover to OpenRouter or Gemini if primary cloud model times out or rate-limits
        if (openRouterKey) {
          try {
            llmJson = await callOpenAiCompatible({
              url: "https://openrouter.ai/api/v1/chat/completions",
              apiKey: openRouterKey,
              model: process.env.OPENROUTER_MODEL || "qwen/qwen3.8-flash",
              providerLabel: "OpenRouter",
              messages,
              existingIntake: heuristicIntake,
              extraHeaders: {
                "HTTP-Referer": `https://${FIRM_INFO.domain}`,
                "X-Title": "Egosa Legal Virtual Assistant",
              },
            });
          } catch {
            if (process.env.GEMINI_API_KEY) {
              llmJson = await callGeminiApi(messages, heuristicIntake);
            }
          }
        } else if (process.env.GEMINI_API_KEY) {
          llmJson = await callGeminiApi(messages, heuristicIntake);
        }
      }
    } else if (openRouterKey) {
      usedProvider = "Egosa Legal Assistant";
      llmJson = await callOpenAiCompatible({
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKey,
        model: process.env.OPENROUTER_MODEL || "qwen/qwen3.8-flash",
        providerLabel: "OpenRouter",
        messages,
        existingIntake: heuristicIntake,
        extraHeaders: {
          "HTTP-Referer": `https://${FIRM_INFO.domain}`,
          "X-Title": "Egosa Legal Virtual Assistant",
        },
      });
    } else if (process.env.GEMINI_API_KEY) {
      usedProvider = "Egosa Legal Assistant";
      llmJson = await callGeminiApi(messages, heuristicIntake);
    } else if (process.env.OLLAMA_BASE_URL) {
      const base = process.env.OLLAMA_BASE_URL.replace(/\/$/, "");
      usedProvider = `Ollama (${process.env.OLLAMA_MODEL || "llama3.2"})`;
      llmJson = await callOpenAiCompatible({
        url: `${base}/v1/chat/completions`,
        model: process.env.OLLAMA_MODEL || "llama3.2",
        providerLabel: "Ollama",
        messages,
        existingIntake: heuristicIntake,
      });
    }
  } catch (err) {
    console.warn("LLM provider call failed, using built-in engine:", err);
    llmJson = null;
  }

  if (llmJson && typeof llmJson.reply === "string" && llmJson.reply.trim().length > 0) {
    const llmIntake = (llmJson.extractedIntake as IntakeData | undefined) || {};
    const merged = mergeIntake(heuristicIntake, llmIntake);

    const llmReasons = Array.isArray(llmJson.escalationReasons)
      ? (llmJson.escalationReasons as string[]).filter((x) => typeof x === "string")
      : [];
    const combinedReasons = Array.from(
      new Set([...safetyNet.escalationReasons, ...llmReasons])
    );
    const escalated = Boolean(llmJson.escalated) || safetyNet.escalated;

    const llmPriority = llmJson.priority as PriorityLevel | undefined;
    const priorityRank: Record<PriorityLevel, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    const finalPriority =
      llmPriority && priorityRank[llmPriority] > priorityRank[safetyNet.priority]
        ? llmPriority
        : safetyNet.priority;

    const readyToForward = Boolean(llmJson.readyToForward) || isIntakeComplete(merged);
    const rawMode = llmJson.mode as "education" | "intake" | "escalation" | undefined;
    const mode = escalated
      ? "escalation"
      : rawMode === "education" || rawMode === "intake"
      ? rawMode
      : "intake";

    const piiPrefix = piiRedacted
      ? "For your privacy, sensitive identification/account numbers were automatically redacted.\n\n"
      : "";

    return {
      reply: `${piiPrefix}${llmJson.reply.trim()}`,
      provider: usedProvider,
      mode,
      escalated,
      escalationReasons: combinedReasons,
      priority: escalated ? "HIGH" : finalPriority,
      readyToForward,
      suggestBooking: Boolean(llmJson.suggestBooking) || escalated || readyToForward,
      extractedIntake: merged,
    };
  }

  return runBuiltinEngine(
    messages,
    existingIntake,
    previouslyEscalated,
    previousReasons,
    piiRedacted
  );
}
