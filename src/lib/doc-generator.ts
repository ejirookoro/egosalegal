import crypto from "crypto";
import {
  getNormalizedOpenRouterKey,
  resolveModelSlotForTier,
} from "./modelTiers";
import { SelfServeDocumentItem } from "./pricing-data";
import { DocumentOrderRecord, FirmSettings } from "./types";

export function signOrderDownloadToken(orderId: string): string {
  const secret =
    process.env.JWT_SECRET ||
    process.env.ATTORNEY_PORTAL_PASSWORD ||
    "egosa-doc-download-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`doc_order:${orderId}`)
    .digest("hex")
    .slice(0, 32);
}

export function verifyOrderDownloadToken(orderId: string, token: string): boolean {
  if (!orderId || !token) return false;
  const expected = Buffer.from(signOrderDownloadToken(orderId), "utf8");
  const actual = Buffer.from(token, "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

async function callModelForLegalDraft(params: {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  customApiUrl?: string;
  customApiKey?: string;
}): Promise<string | null> {
  const { model, systemPrompt, userPrompt, customApiUrl, customApiKey } = params;
  const lowerModel = model.toLowerCase();

  // 1. Custom dedicated legal model endpoint (OpenAI-compatible) if configured
  if (customApiUrl) {
    const endpoint = customApiUrl.endsWith("/chat/completions")
      ? customApiUrl
      : `${customApiUrl.replace(/\/$/, "")}/chat/completions`;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (customApiKey) headers["Authorization"] = `Bearer ${customApiKey}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) throw new Error(`Custom docgen endpoint status ${res.status}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  }

  // 2. OpenRouter routing for multi-provider models (e.g. anthropic/*, google/*, openai/gpt-4*, openai/gpt-5*, deepseek/*)
  const openRouterKey = getNormalizedOpenRouterKey();
  const isGroqNativeModel =
    lowerModel.startsWith("openai/gpt-oss") ||
    lowerModel.startsWith("qwen/") ||
    lowerModel.startsWith("allam-");
  const isDirectGeminiModel =
    lowerModel.startsWith("gemini-") || lowerModel.startsWith("gemma-");

  if (openRouterKey && !isGroqNativeModel && !isDirectGeminiModel) {
    const usesBoundedReasoning =
      lowerModel.includes("deepseek-v4") ||
      lowerModel.includes("deepseek-r1") ||
      lowerModel.includes("glm-5");

    const orPayload: Record<string, unknown> = {
      model,
      temperature: 0.2,
      provider: { sort: "throughput" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };
    if (usesBoundedReasoning) {
      orPayload.reasoning = { effort: "low" };
    } else if (lowerModel.includes("qwen3")) {
      orPayload.reasoning = { effort: "none" };
    }

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openRouterKey}`,
        "HTTP-Referer": `https://${process.env.domain || "egosalegal.com"}`,
        "X-Title": "Egosa Legal Document Studio",
      },
      body: JSON.stringify(orPayload),
      signal: AbortSignal.timeout(26_000),
    });
    if (!res.ok) throw new Error(`OpenRouter docgen status ${res.status}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  }

  // 3. Direct Gemini family routing when model starts with gemini- or gemma-
  if (isDirectGeminiModel && process.env.GEMINI_API_KEY) {
    const key = process.env.GEMINI_API_KEY.trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) throw new Error(`Gemini docgen status ${res.status}`);
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  }

  // 3. Groq Cloud OpenAI-compatible routing
  if (process.env.GROQ_API_KEY) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) throw new Error(`Groq docgen status ${res.status}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  }

  return null;
}

function buildDeterministicTexasLegalDraft(params: {
  doc: SelfServeDocumentItem;
  clientName: string;
  inputs: Record<string, string>;
  effectiveDate: string;
}): string {
  const { doc, clientName, inputs, effectiveDate } = params;
  const fieldSummaryLines = doc.fields
    .map((f) => `- **${f.label}:** ${inputs[f.key]?.trim() || "[To Be Inserted Prior to Execution]"}`)
    .join("\n");

  const notarySection = doc.recommendsNotary
    ? `\n\n## STATE OF TEXAS NOTARY ACKNOWLEDGMENT\n\nSTATE OF TEXAS §\nCOUNTY OF BEXAR §\n\nThis instrument was acknowledged before me on ________________________, 20____, by the signatory(ies) named above, proved to me on the basis of satisfactory government-issued photographic identification to be the person(s) whose name(s) are subscribed to the foregoing instrument, and acknowledged that they executed the same for the purposes and consideration therein expressed.\n\n_____________________________________________\nNotary Public, State of Texas\nMy Commission Expires: ______________________`
    : "";

  return `# ${doc.name.toUpperCase()}

**Effective Date:** ${effectiveDate}  
**Prepared Via:** Egosa Legal PLLC Self-Serve Document Portal (San Antonio, Texas)  
**Ordering Party:** ${clientName}

---

## RECITALS & SCHEDULE OF TRANSACTION SPECIFICS

This ${doc.name} (the "Instrument" or "Agreement") is entered into and made effective as of ${effectiveDate}, under the laws of the State of Texas, incorporating the following party and matter particulars supplied by the ordering party:

${fieldSummaryLines}

WHEREAS, the parties desire to set forth clear, binding rights, covenants, responsibilities, and Texas statutory protections governing the subject matter described above;

NOW, THEREFORE, in consideration of the mutual promises, covenants, and valuable consideration recited herein, the adequacy and receipt of which are hereby acknowledged, it is agreed and declared as follows:

## ARTICLE I — SCOPE, PURPOSE & OPERATIVE PROVISIONS

1.1 **Operative Scope.** This Instrument governs the specific legal relationship, property, governance structure, estate disposition, or formal notice identified in the Schedule of Transaction Specifics above. All schedules and recitals are incorporated into the operative body of this Instrument by reference.

1.2 **Performance & Standards.** Where services, duties, fiduciary authorities, or leasehold obligations are established herein, each party shall perform in good faith and in strict accordance with applicable Texas statutes—including, as applicable to the category of this Instrument, the Texas Business Organizations Code, Texas Property Code, Texas Estates Code, Texas Civil Practice and Remedies Code, and Texas Uniform Trade Secrets Act.

## ARTICLE II — FINANCIAL TERMS, CONSIDERATION & ALLOCATIONS

2.1 **Consideration & Payment.** Any compensation, capital contribution, rent, purchase price, loan principal, or settlement sum specified in the Schedule of Transaction Specifics shall be paid in lawful currency of the United States strictly in accordance with the stated schedule.

2.2 **Taxes, Pass-Through Costs & Late Remedies.** Except as expressly shifted herein, each party bears its own income and franchise taxes. Past-due monetary obligations not cured within ten (10) days following written notice shall accrue interest at the lesser of twelve percent (12%) per annum or the maximum lawful non-usurious rate permitted under the Texas Finance Code.

## ARTICLE III — CONFIDENTIALITY, INTELLECTUAL PROPERTY & PROTECTIVE COVENANTS

3.1 **Confidential Information.** Non-public business, financial, technical, client, or personal records disclosed in connection with this Instrument shall be held in strict confidence and used solely for the permitted purpose stated above, subject to Texas Uniform Trade Secrets Act (Tex. Civ. Prac. & Rem. Code Ch. 134A) protections.

3.2 **Ownership & Title.** All pre-existing property and background intellectual property remain vested in the originating owner, while deliverables, conveyances, or fiduciary transfers expressly designated in the Schedule of Transaction Specifics shall vest upon satisfaction of the stated conditions precedent.

## ARTICLE IV — RISK ALLOCATION, DEFAULT & TEXAS DISPUTE RESOLUTION

4.1 **Notice & Cure.** Unless a shorter statutory period applies, a party alleging breach or non-performance shall deliver written notice specifying the default and allow ten (10) business days to cure prior to exercising termination or acceleration remedies.

4.2 **Limitation of Consequential Damages.** Except for breaches of confidentiality, intellectual property infringement, gross negligence, or willful misconduct, neither party shall be liable for speculative, indirect, or consequential damages.

4.3 **Governing Law & Mandatory Venue.** This Instrument shall be governed by, construed, and enforced exclusively in accordance with the laws of the **State of Texas**, without regard to conflict-of-laws rules. Exclusive venue for any judicial proceeding arising out of or relating to this Instrument shall lie in the state or federal courts sitting in **Bexar County, Texas** (or the Texas county where real property or an estate is situated, where mandatory by statute).

4.4 **Entire Understanding; Amendments; Electronic Signatures.** This Instrument constitutes the complete integrated text of the draft regarding its subject matter and may be modified only by a signed writing. Counterparts and electronic signatures executed pursuant to the Texas Uniform Electronic Transactions Act (Tex. Bus. & Com. Code Ch. 322) carry full legal force and effect.

---

## EXECUTION & SIGNATURES

IN WITNESS WHEREOF, the undersigned have executed this ${doc.name} as of the Effective Date written above.

**PRIMARY SIGNATORY / FIRST PARTY:**

Signature: _________________________________________  
Printed Name / Title: _______________________________  
Date: ______________________________________________

**COUNTERPARTY / WITNESS / SECOND SIGNATORY (IF APPLICABLE):**

Signature: _________________________________________  
Printed Name / Title: _______________________________  
Date: ______________________________________________${notarySection}`;
}

export async function generateLegalDocumentDraft(params: {
  doc: SelfServeDocumentItem;
  clientName: string;
  inputs: Record<string, string>;
  settings?: Partial<FirmSettings>;
}): Promise<{ title: string; body: string }> {
  const { doc, clientName, inputs, settings } = params;
  const effectiveDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const slot = resolveModelSlotForTier(doc.complexityTier, settings);

  const systemPrompt = `You are a senior Texas transactional, real estate, and estate planning legal document drafting engine operating for Egosa Legal PLLC (San Antonio, Texas).
Generate a complete, formal, execution-ready legal document in clean Markdown (# Title, ## Article Headings, numbered clauses 1.1, 1.2, etc.).
STRICT RULES:
1. Draft the FULL operative legal text tailored specifically to Texas law (citing relevant Texas statutes naturally where appropriate, such as the Texas Business Organizations Code, Texas Property Code, Texas Estates Code, Texas Finance Code, TDPSA, or Tex. Civ. Prac. & Rem. Code Ch. 38).
2. Incorporate every party name, address, amount, term, and detail provided by the user seamlessly into the recitals and operative clauses. If an optional detail is blank, insert a clean bracketed placeholder like [Insert Date].
3. Include complete boilerplate articles (Definitions/Recitals, Core Operative Terms, Representations & Warranties, Default/Remedies, Governing Law & Bexar County/Texas Venue, Entire Agreement, Electronic Signatures) plus formal Signature Blocks${
    doc.recommendsNotary
      ? " and a State of Texas Notary Public Acknowledgment block"
      : ""
  }.
4. Do NOT output conversational chatter, code fences, or internal notes—output ONLY the formal legal document text.`;

  const formattedInputs = doc.fields
    .map((f) => `${f.label}: ${inputs[f.key]?.trim() || "[Leave Clean Bracketed Placeholder]"}`)
    .join("\n");

  const userPrompt = `Document Type: ${doc.name}
Category: ${doc.category}
Effective Date: ${effectiveDate}
Ordering Party: ${clientName}
Key Highlights Required:
- ${doc.includedHighlights.join("\n- ")}

Client-Provided Deal / Matter Specifics:
${formattedInputs}

Draft the complete, publication-grade Texas legal instrument now.`;

  // Try primary complexity-tier slot first, then OpenRouter/Gemini/Groq fallbacks, then deterministic Texas legal builder
  const hasOr = Boolean(getNormalizedOpenRouterKey());
  const candidateModels = Array.from(
    new Set([
      slot.primaryModel,
      ...(hasOr
        ? ["z-ai/glm-5.3-flashx-legal", "deepseek/deepseek-v3.2", "qwen/qwen3.8-flash"]
        : []),
      process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash",
      process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b",
    ])
  );

  for (const candidateModel of candidateModels) {
    try {
      const drafted = await callModelForLegalDraft({
        model: candidateModel,
        systemPrompt,
        userPrompt,
        customApiUrl:
          candidateModel === slot.primaryModel ? slot.customApiUrl : undefined,
        customApiKey:
          candidateModel === slot.primaryModel ? slot.customApiKey : undefined,
      });
      if (drafted && drafted.length > 400) {
        return {
          title: doc.name,
          body: drafted.replace(/^```markdown\s*/i, "").replace(/\s*```$/, "").trim(),
        };
      }
    } catch {
      // Proceed to next fallback model seamlessly
    }
  }

  return {
    title: doc.name,
    body: buildDeterministicTexasLegalDraft({
      doc,
      clientName,
      inputs,
      effectiveDate,
    }),
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineMarkdown(line: string): string {
  const escaped = escapeHtml(line);
  return escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

export function markdownLegalToHtmlBody(md: string): string {
  const lines = md.split(/\r?\n/);
  const htmlParts: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      htmlParts.push('<div style="height:8pt;"></div>');
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      htmlParts.push('<hr style="border:none;border-top:1px solid #94a3b8;margin:14pt 0;" />');
      continue;
    }
    if (line.startsWith("# ")) {
      htmlParts.push(
        `<h1 style="font-size:16pt;text-align:center;text-transform:uppercase;letter-spacing:0.06em;margin:0 0 14pt 0;font-weight:bold;">${formatInlineMarkdown(
          line.slice(2).trim()
        )}</h1>`
      );
      continue;
    }
    if (line.startsWith("## ")) {
      htmlParts.push(
        `<h2 style="font-size:12pt;text-transform:uppercase;letter-spacing:0.04em;margin:16pt 0 6pt 0;font-weight:bold;border-bottom:1px solid #cbd5e1;padding-bottom:3pt;">${formatInlineMarkdown(
          line.slice(3).trim()
        )}</h2>`
      );
      continue;
    }
    if (line.startsWith("### ")) {
      htmlParts.push(
        `<h3 style="font-size:11pt;margin:12pt 0 4pt 0;font-weight:bold;">${formatInlineMarkdown(
          line.slice(4).trim()
        )}</h3>`
      );
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      htmlParts.push(
        `<p style="margin:3pt 0 3pt 18pt;line-height:1.55;">&bull; ${formatInlineMarkdown(
          line.slice(2).trim()
        )}</p>`
      );
      continue;
    }
    htmlParts.push(
      `<p style="margin:0 0 8pt 0;line-height:1.6;text-align:justify;">${formatInlineMarkdown(
        line
      )}</p>`
    );
  }

  return htmlParts.join("\n");
}

export function renderWordDocBuffer(order: DocumentOrderRecord): Buffer {
  const bodyHtml = markdownLegalToHtmlBody(order.documentBody);
  const attorneyReviewNote = order.addOns.includes("attorney_review")
    ? "Attorney Review & Sign-Off Requested — Queued with Egosa Legal PLLC Counsel"
    : "Self-Serve Automated Legal Draft — Subject to Final Review Prior to Execution";

  const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(order.documentTitle)}</title>
<style>
  @page Section1 {
    size: 8.5in 11.0in;
    margin: 1.0in 1.0in 1.0in 1.0in;
  }
  div.Section1 { page: Section1; }
  body {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 11.5pt;
    color: #0f172a;
  }
  .header-banner {
    border-bottom: 2px solid #080E1A;
    padding-bottom: 8pt;
    margin-bottom: 18pt;
    font-size: 9pt;
    color: #475569;
  }
  .disclaimer-footer {
    margin-top: 24pt;
    padding-top: 8pt;
    border-top: 1px solid #cbd5e1;
    font-size: 8.5pt;
    color: #64748b;
    font-style: italic;
  }
</style>
</head>
<body>
  <div class="Section1">
    <div class="header-banner">
      <strong>EGOSA LEGAL PLLC • SELF-SERVE LEGAL DOCUMENT FOLIO</strong><br/>
      Order Reference: ${escapeHtml(order.id)} • Prepared for: ${escapeHtml(
    order.clientName
  )} • Status: ${escapeHtml(attorneyReviewNote)}
    </div>
    ${bodyHtml}
    <div class="disclaimer-footer">
      Notice: Self-serve documents generated prior to a signed engagement agreement and completed conflict check are provided as user-directed legal forms and do not alone establish an attorney-client relationship unless Attorney Review or Full Firm Representation is engaged with Egosa Legal PLLC (San Antonio, Texas • contact@egosalegal.com). 100% of your self-serve fee is eligible for credit toward bespoke firm representation within 14 days.
    </div>
  </div>
</body>
</html>`;

  return Buffer.from(wordHtml, "utf8");
}

export function renderPrintableHtml(order: DocumentOrderRecord, wordUrl: string): string {
  const bodyHtml = markdownLegalToHtmlBody(order.documentBody);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(order.documentTitle)} — Egosa Legal PLLC</title>
<style>
  body {
    margin: 0;
    background: #eef2f6;
    font-family: "Georgia", "Times New Roman", serif;
    color: #0f172a;
  }
  .toolbar {
    position: sticky;
    top: 0;
    background: #080E1A;
    color: #ffffff;
    padding: 12px 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-family: system-ui, -apple-system, sans-serif;
    border-bottom: 1px solid rgba(212,175,99,0.35);
    z-index: 20;
  }
  .toolbar-actions { display: flex; gap: 10px; align-items: center; }
  .btn {
    border-radius: 999px;
    padding: 8px 16px;
    font-size: 12px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    border: none;
  }
  .btn-gold { background: #D4AF63; color: #080E1A; }
  .btn-outline { background: rgba(255,255,255,0.1); color: #ffffff; border: 1px solid rgba(255,255,255,0.25); }
  .sheet {
    max-width: 8.5in;
    margin: 28px auto;
    background: #ffffff;
    padding: 0.9in 1in;
    box-shadow: 0 20px 50px rgba(8,14,26,0.12);
    box-sizing: border-box;
  }
  .folio-meta {
    border-bottom: 2px solid #080E1A;
    padding-bottom: 10px;
    margin-bottom: 24px;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 11px;
    color: #475569;
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  .footer-note {
    margin-top: 32px;
    padding-top: 12px;
    border-top: 1px solid #cbd5e1;
    font-size: 11px;
    color: #64748b;
    font-style: italic;
  }
  @media print {
    body { background: #ffffff; }
    .toolbar { display: none !important; }
    .sheet { margin: 0; padding: 0.5in; box-shadow: none; max-width: 100%; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong style="color:#D4AF63;letter-spacing:0.08em;font-size:11px;text-transform:uppercase;display:block;">Egosa Legal PLLC • Print &amp; PDF Preview</strong>
      <span style="font-size:13px;">${escapeHtml(order.documentTitle)} (Order ${escapeHtml(order.id)})</span>
    </div>
    <div class="toolbar-actions">
      <a class="btn btn-outline" href="${escapeHtml(wordUrl)}">Download Editable Word (.doc)</a>
      <button class="btn btn-gold" onclick="window.print()">Print / Save as PDF</button>
    </div>
  </div>
  <div class="sheet">
    <div class="folio-meta">
      <span><strong>EGOSA LEGAL PLLC</strong> • San Antonio, Texas</span>
      <span>Prepared for: ${escapeHtml(order.clientName)} • Total Paid/Billed: $${order.totalPrice.toFixed(2)}</span>
    </div>
    ${bodyHtml}
    <div class="footer-note">
      Notice: Self-serve documents generated prior to a signed engagement agreement are provided as user-directed legal forms. 100% of your self-serve fee may be credited toward bespoke firm counsel within 14 days via contact@egosalegal.com.
    </div>
  </div>
</body>
</html>`;
}
