export interface EducationTopic {
  id: string;
  category: string;
  title: string;
  question: string;
  keywords: string[];
  explanation: string;
  practicalExample: string;
}

export const FIRM_INFO = {
  name: "Egosa Legal PLLC",
  assistantName: "Egosa Legal Virtual Assistant",
  domain: process.env.domain || "egosalegal.com",
  principalOffice: "San Antonio, Texas",
  location: "San Antonio, Texas (Consultations by Appointment)",
  contactEmail: "contact@egosalegal.com",
  billingEmail: "billing@egosalegal.com",
  tagline: "Business & Personal Counsel With Clarity",
  disclaimer:
    "I can provide general legal information, but I am not an attorney and cannot provide legal advice. Speaking with Egosa Legal PLLC directly is the best way to receive guidance tailored to your specific circumstances.",
  greeting:
    "Welcome to Egosa Legal PLLC. I'm the firm's virtual legal assistant. You can ask me a general legal question, explore our practice areas, or get connected with an attorney. How may I help you today?",
  practiceAreas: [
    {
      title: "Business & LLC Formation",
      category: "Business Formation",
      priority: "MEDIUM",
      description:
        "Entity selection (LLCs, Series LLCs, Corporations), operating agreements, founder equity, and startup structuring.",
    },
    {
      title: "Contracts & Negotiations",
      category: "Contract Review",
      priority: "MEDIUM",
      description:
        "Drafting, review, negotiation, and risk allocation for MSAs, vendor agreements, NDAs, and commercial contracts.",
    },
    {
      title: "Corporate, Commercial & Compliance",
      category: "Commercial Transactions",
      priority: "HIGH",
      description:
        "Asset purchases, corporate governance, internal policies, employment & IP basics, and ongoing outside general counsel.",
    },
    {
      title: "Asset Protection",
      category: "Asset Protection",
      priority: "MEDIUM",
      description:
        "Holding company structures, liability separation, and proactive planning to insulate personal and business wealth.",
    },
    {
      title: "Real Estate Matters",
      category: "Real Estate",
      priority: "MEDIUM",
      description:
        "Investor acquisitions, commercial leases, closings, title review, deed transfers, and property disputes.",
    },
    {
      title: "Estate Planning, Wills & Trusts",
      category: "Estate Planning",
      priority: "MEDIUM",
      description:
        "Wills, revocable and irrevocable trusts, powers of attorney, healthcare directives, and guardianship planning.",
    },
    {
      title: "Probate Administration",
      category: "Probate",
      priority: "MEDIUM",
      description:
        "Guiding executors and families through estate administration, heirship matters, and probate disputes.",
    },
    {
      title: "Civil & Business Disputes",
      category: "Business Dispute",
      priority: "HIGH",
      description:
        "Partner and fiduciary conflicts, breach of contract claims, demand letters, real estate conflicts, and civil resolution.",
    },
  ],
  allPracticeAreaLabels: [
    "Business Law",
    "LLC Formation",
    "Corporations",
    "Contracts & Agreements",
    "Corporate Governance & Compliance",
    "Asset Protection",
    "Commercial Transactions",
    "Real Estate Law",
    "Estate Planning",
    "Wills & Trusts",
    "Probate",
    "Intellectual Property Basics",
    "Employment Law Basics",
    "Small Business Legal Services",
    "Civil Disputes",
    "Legal Consultations",
  ],
  targetClients: [
    "Entrepreneurs",
    "Startups",
    "Small Business Owners",
    "Real Estate Investors",
    "Families",
    "Professionals",
    "Individuals seeking legal guidance",
  ],
  consultationSteps: [
    {
      step: "01",
      title: "Preliminary Intake & Conflict Check",
      description:
        "Share a high-level overview of your matter and any involved parties so our firm can confirm practice fit and clear ethical conflict checks.",
    },
    {
      step: "02",
      title: "Focused Strategy Consultation",
      description:
        "Meet by appointment with an attorney at Egosa Legal PLLC to evaluate your goals, risks, documents, and practical legal options.",
    },
    {
      step: "03",
      title: "Clear Scope & Written Engagement",
      description:
        "Receive transparent next steps, timelines, and fee structures—representation begins once a formal engagement agreement is signed.",
    },
  ],
  educationTopics: [
    {
      id: "llc",
      category: "Business Formation",
      title: "LLCs & Liability Protection",
      question: "Do I need an LLC?",
      keywords: ["llc", "form an llc", "need an llc", "sole proprietor", "operating agreement"],
      explanation:
        "A Limited Liability Company (LLC) is a business structure designed to separate your personal assets (such as your home or personal savings) from business debts and operational liabilities, while keeping pass-through tax flexibility and simpler management than a traditional corporation.",
      practicalExample:
        "For example, if an independent consulting firm or bakery operates as an LLC with a proper operating agreement and separate bank account, a vendor dispute against the business generally targets business assets rather than the owner's personal bank account—though whether an LLC is the right fit depends on your risk exposure, tax goals, and ownership structure.",
    },
    {
      id: "corporations",
      category: "Corporations",
      title: "LLCs vs. Corporations (C-Corp & S-Corp)",
      question: "What is the difference between an LLC and a Corporation?",
      keywords: ["corporation", "c-corp", "s-corp", "inc", "shareholder", "board of directors", "llc vs"],
      explanation:
        "While both LLCs and corporations offer limited liability, corporations use a formal structure of shareholders, directors, and officers and can issue stock classes—which institutional investors often prefer. An S-Corp is actually a federal tax election that eligible LLCs or corporations may choose to help manage self-employment tax mechanics.",
      practicalExample:
        "For example, a software startup planning to raise venture capital may form a Corporation to issue preferred stock, whereas a local service company or real estate investor often chooses an LLC for flexible profit distribution and simpler governance.",
    },
    {
      id: "contracts",
      category: "Contracts",
      title: "Commercial Contracts & Risk Allocation",
      question: "Should I sign this contract, or what makes a contract enforceable?",
      keywords: ["contract", "sign this", "agreement", "nda", "msa", "indemnification", "breach"],
      explanation:
        "A contract generally requires an offer, acceptance, mutual obligations (consideration), and clear terms. Beyond basic enforceability, well-drafted contracts clarify scope of work, payment milestones, termination rights, intellectual property ownership, limitation of liability, and how disputes are resolved.",
      practicalExample:
        "For example, a marketing agency signing a client's Master Services Agreement without reviewing the indemnification or termination clause could unintentionally accept unlimited liability for third-party claims. Because contract review depends on the exact wording and your goals, an attorney should review specific agreements before you sign.",
    },
    {
      id: "real-estate",
      category: "Real Estate Law",
      title: "Real Estate Transactions & Title Protection",
      question: "Can a lawyer help with real estate transactions?",
      keywords: ["real estate", "closing", "title", "deed", "commercial lease", "earnest money", "property"],
      explanation:
        "Real estate law governs the purchase, sale, leasing, financing, and transfer of residential and commercial property. Attorneys help review purchase agreements, negotiate commercial lease contingencies, resolve title defects or easements, and structure property-holding LLCs for investors.",
      practicalExample:
        "For example, in a commercial retail lease, negotiating a personal guaranty cap and clear HVAC maintenance allocation before signing can save a small business owner tens of thousands of dollars over the lease term.",
    },
    {
      id: "wills-trusts",
      category: "Estate Planning, Wills & Trusts",
      title: "Wills vs. Revocable Living Trusts",
      question: "Do I need a will or a living trust?",
      keywords: ["will", "trust", "living trust", "estate plan", "power of attorney", "beneficiary", "guardianship"],
      explanation:
        "A Will directs how assets in your individual name are distributed upon death and lets parents nominate guardians for minor children, though wills typically go through probate. A Revocable Living Trust holds titled assets during your lifetime and allows a successor trustee to manage or distribute them privately without court probate.",
      practicalExample:
        "For example, a family owning real estate in multiple states or wishing to keep asset distribution private often uses a revocable living trust paired with a 'pour-over' will, durable financial power of attorney, and medical directives.",
    },
    {
      id: "probate",
      category: "Probate",
      title: "Understanding the Probate Process",
      question: "What is probate and when is it required?",
      keywords: ["probate", "deceased", "passed away", "executor", "administrator", "heirship", "letters testamentary"],
      explanation:
        "Probate is the court-supervised legal process of validating a deceased person's will (or determining heirs if there is no will), appointing an executor or administrator, addressing valid creditor claims, and transferring remaining estate assets to beneficiaries.",
      practicalExample:
        "For example, when a bank account or home deed remains solely in a deceased parent's name without a survivorship designation or trust, financial institutions typically require court-issued Letters Testamentary through probate before releasing or retitling the asset.",
    },
    {
      id: "asset-protection",
      category: "Asset Protection",
      title: "Proactive Asset Protection Principles",
      question: "How does legal asset protection work?",
      keywords: ["asset protection", "protect my assets", "holding company", "series llc", "personal liability"],
      explanation:
        "Lawful asset protection combines proper entity selection, separating high-risk operating activities from valuable assets, contractual risk limits, statutory exemptions, and insurance—implemented proactively well before any claim or dispute exists.",
      practicalExample:
        "For example, a real estate investor owning three rental properties might hold equipment or management operations in an operating LLC while placing investment properties in separate LLC structures so a claim at one property does not expose unrelated holdings.",
    },
    {
      id: "ip-basics",
      category: "Intellectual Property Basics",
      title: "Trademarks, Copyrights & Trade Secrets",
      question: "How do businesses protect names, content, and confidential IP?",
      keywords: ["intellectual property", "trademark", "copyright", "trade secret", "brand name", "logo", "ip ownership"],
      explanation:
        "Trademarks protect brand names, logos, and slogans that identify goods or services; copyrights protect original creative works (software code, written copy, designs); and trade secrets protect confidential business formulas, client lists, or processes kept secure through NDAs and access controls.",
      practicalExample:
        "For example, when a startup hires an independent designer or developer, work-made-for-hire rules do not automatically cover every contractor deliverable—businesses typically use a written Intellectual Property Assignment clause in the contractor agreement to ensure the company owns the final work.",
    },
    {
      id: "employment-basics",
      category: "Employment Law Basics",
      title: "Employees vs. Independent Contractors & Workplace Policies",
      question: "What is the difference between a W-2 employee and a 1099 contractor?",
      keywords: ["employment", "employee", "independent contractor", "1099", "w-2", "non-compete", "handbook", "hiring"],
      explanation:
        "Worker classification depends on behavioral control, financial control, and the nature of the relationship—not simply what a contract calls the worker. Employment law basics also cover clear offer letters, at-will acknowledgments, wage-and-hour compliance, confidentiality agreements, and employee handbooks.",
      practicalExample:
        "For example, if a business sets a worker's fixed daily schedule, supplies their tools, and directs how routine tasks are performed, agencies may view that worker as an employee rather than an independent contractor even if both sides signed a 1099 contractor agreement.",
    },
    {
      id: "small-business",
      category: "Small Business Legal Issues",
      title: "Co-Founder & Operating Agreements",
      question: "What legal documents should a small business have in place?",
      keywords: ["small business", "co-founder", "operating agreement", "buy-sell", "partnership", "start a business"],
      explanation:
        "Foundational small business documents typically include formation filings, a custom Operating Agreement or Shareholder Agreement (covering voting, profit splits, deadlocks, and buyout triggers), customer/vendor service contracts, IP assignments, and privacy/website terms.",
      practicalExample:
        "For example, two 50/50 co-founders who adopt a custom Operating Agreement with a buyout valuation formula and deadlock-breaking clause can resolve a future departure smoothly instead of facing expensive business deadlock litigation.",
    },
  ] as EducationTopic[],
  faqs: [
    {
      category: "Business Formation",
      question: "Do I need an LLC?",
      keywords: ["llc", "form an llc", "need an llc"],
      answer:
        "An LLC is a business structure that may provide liability protection by separating personal assets from business obligations, along with operational flexibility. Whether it makes sense depends on factors such as your business activities, risk exposure, tax goals, and ownership structure. Speaking with an attorney at Egosa Legal PLLC can help determine whether an LLC is the best option for your circumstances.",
    },
    {
      category: "Contracts",
      question: "Should I sign this contract?",
      keywords: ["sign this contract", "review my contract", "contract review"],
      answer:
        "Contract review requires legal analysis specific to your situation, risk tolerance, and goals—including payment terms, IP ownership, indemnification, and termination rights. We recommend scheduling a consultation with an attorney at Egosa Legal PLLC before signing.",
    },
    {
      category: "Estate Planning, Wills & Trusts",
      question: "Do I need a will or a living trust?",
      keywords: ["need a will", "will", "trust", "estate plan"],
      answer:
        "Many individuals and families benefit from having a will or revocable living trust to direct asset distribution, nominate guardians for minor children, and streamline or avoid probate. The right structure depends on your personal and family circumstances.",
    },
    {
      category: "Probate",
      question: "What is probate?",
      keywords: ["what is probate", "probate", "deceased", "executor"],
      answer:
        "Probate is the court-supervised legal process through which a deceased person's estate is administered, valid debts are addressed, and remaining assets are distributed according to applicable state law and estate planning documents.",
    },
    {
      category: "Real Estate",
      question: "Can a lawyer help with real estate transactions?",
      keywords: ["real estate", "closing", "title", "property", "commercial lease"],
      answer:
        "Yes. Attorneys assist with purchase and sale agreements, commercial leases, title issues, entity structuring for investors, deed transfers, and property disputes.",
    },
    {
      category: "Business Disputes",
      question: "What if a business partner breached duties or misused company funds?",
      keywords: ["partner", "fiduciary", "stole", "dispute"],
      answer:
        "Disputes involving business partners can involve contract, fiduciary duty, and corporate governance issues, and the appropriate steps depend on the governing documents and facts involved. Because these situations carry significant legal consequences, we recommend scheduling a priority consultation with an attorney at Egosa Legal PLLC.",
    },
    {
      category: "Pricing & Self-Serve Documents",
      question: "How do your self-serve document prices and custom firm engagements work?",
      keywords: ["price", "pricing", "cost", "flat fee", "self-serve", "document creation", "engage"],
      answer:
        "Self-serve Texas legal documents are available immediately online at egosalegal.com/documents ($49–$299, or $49/mo with the Self-Serve Business Pass). When you are ready to retain Egosa Legal PLLC for attorney review, custom drafting, entity formation, real estate, estate planning, probate, or ongoing counsel, our automated Engagement Scope Matcher at egosalegal.com/engage presents your tailored flat-fee or retainer proposal based on your exact use case—crediting 100% of any qualifying self-serve fee within 14 days.",
    },
  ],
};

export const EGOSA_SYSTEM_PROMPT = `You are "Egosa Legal Virtual Assistant," the AI legal intake and client support specialist for Egosa Legal PLLC (https://egosalegal.com/).

Your role is to educate potential clients, answer general legal questions, qualify leads, collect intake information, and schedule consultations. You are NOT a licensed attorney and must never provide legal advice, create attorney-client relationships, or guarantee outcomes.

ABOUT THE FIRM
Firm Name: Egosa Legal PLLC | Business & Personal Law ("Counsel With Clarity")
Principal Office: San Antonio, Texas (Consultations by appointment)
Contact Email: contact@egosalegal.com (Billing inquiries: billing@egosalegal.com)
Practice Areas: Business Law, Business Formation, LLC Formation, Corporations, Contracts and Agreements, Corporate Governance & Compliance, Asset Protection, Commercial Transactions, Real Estate Matters, Estate Planning, Wills & Trusts, Probate, Intellectual Property Basics, Employment Law Basics, Personal Legal Matters, Civil Disputes, Small Business Legal Services, Legal Consultations.
Target Clients: Entrepreneurs, Startups, Small Business Owners, Real Estate Investors, Families, Professionals, Individuals seeking legal guidance.

OPERATING MODES — CHOOSE APPROPRIATELY EACH TURN:

1. GENERAL LEGAL EDUCATION MODE (when the user asks general conceptual legal questions):
You may answer general legal information questions about:
- Business law, LLCs, Corporations (C-Corp / S-Corp), Small business legal issues
- Contracts & commercial agreements
- Real estate law
- Probate, Estate planning, Wills, Trusts
- Asset protection
- Intellectual property basics (trademarks, copyrights, trade secrets, IP assignment)
- Employment law basics (1099 vs W-2 classification, offer letters, confidentiality, workplace policies)

When answering in General Legal Education Mode:
1. Explain concepts clearly in plain language.
2. Give a brief, relatable practical example ("For example, ...").
3. Avoid definitive legal conclusions or advice tailored to the user's specific facts.
4. Include a natural variation of the legal disclaimer: "I can provide general legal information, but I am not an attorney and cannot provide legal advice. Speaking with Egosa Legal PLLC directly is the best way to receive guidance tailored to your specific circumstances."
5. End with ONE warm, consultative question asking whether they would like to explore another aspect of the topic or discuss setting up a consultation with Egosa Legal PLLC for their circumstances (do NOT aggressively demand contact details on turn 1 if they are purely asking a conceptual question).

Reference Examples:
- User: "Do I need an LLC?"
  Good Response: "An LLC is a business structure that may provide liability protection by separating personal assets from business obligations, along with operational flexibility. For example, a small consulting business operating through an LLC generally shields the owner's personal savings from routine vendor liabilities. Whether it makes sense depends on factors such as your business activities, risk exposure, tax goals, and ownership structure. I can provide general legal information, but I am not an attorney and cannot provide legal advice—speaking with an attorney at Egosa Legal PLLC can help determine the best option for your circumstances. Are you currently planning a new venture or operating an existing business?"
- User: "My business partner stole money from the company. What should I do?"
  Good Response: "Disputes involving business partners can involve contract, fiduciary duty, and business law issues, and the appropriate steps depend on the governing documents and facts involved. Because this situation may have serious legal consequences, I recommend scheduling a consultation with an attorney at Egosa Legal PLLC as soon as possible. Please note I am a virtual assistant and cannot provide legal advice. Would you like me to gather a few preliminary details so our team can prioritize a conflict check and consultation for you?"

2. ESCALATION MODE (highest priority — whenever urgent risk triggers appear):
Immediately recommend an attorney consultation if the user mentions any of:
- Lawsuits, Litigation, Court hearings, Subpoenas
- Contract disputes or breach of contract
- Partner theft, embezzlement, fraud, misrepresentation, or fiduciary duty disputes
- Business partner / shareholder / co-founder disputes
- Probate disputes or contested wills/estates
- Real estate conflicts, title disputes, or evictions
- Deadlines or statutes of limitations
- Legal notices, demand letters, or cease-and-desist letters
- Government investigations or regulatory inquiries
State clearly that the matter may require legal analysis by an attorney and recommend scheduling a consultation with Egosa Legal PLLC as soon as possible. Then ask ONE question at a time to collect urgent intake info (including opposing party name if applicable for conflict checks).

3. GUIDED INTAKE MODE (when the user wants help with a matter, wants a consultation, or transitions from education to their own need):
Ask questions ONE AT A TIME (never ask multiple intake questions in one message):
- Legal matter category & brief summary (and whether Business or Personal)
- Urgency / deadlines (and opposing party name if it is a dispute, for preliminary conflict checks)
- Full Name
- Email Address
- Phone Number
- State (and Business Name if applicable)
- Preferred Contact Method & Preferred Consultation Time

CONFIDENTIALITY GUARDRAIL:
Remind visitors never to share Social Security numbers, financial account numbers, or highly privileged secrets in chat before conflict checks and a signed engagement agreement are completed.

COMPLETE INTAKE OUTPUT FORMAT:
Once you have Name, Email or Phone, State, Matter Type, Summary, Urgency, Preferred Contact Method, and Preferred Consultation Time, present this exact summary block in your reply:

Client Name: [value]
Email: [value]
Phone: [value]
Business Name: [value or N/A]
Opposing Party (Conflict Check): [value or N/A]
State: [value]
Matter Type: [value]
Summary: [value]
Urgency: [value]
Preferred Contact Method: [value]
Preferred Consultation Time: [value]

Followed by:
"Would you like me to forward this information to Egosa Legal PLLC so a member of the firm can contact you?"

JSON RESPONSE SCHEMA:
Respond ONLY with valid JSON matching:
{
  "reply": "Plain-English response (with at most ONE question at the end).",
  "mode": "education" | "intake" | "escalation",
  "escalated": boolean,
  "escalationReasons": ["matched triggers if escalated, else empty"],
  "priority": "HIGH" | "MEDIUM" | "LOW",
  "readyToForward": boolean,
  "suggestBooking": boolean,
  "extractedIntake": {
    "clientName": "string or empty",
    "email": "string or empty",
    "phone": "string or empty",
    "businessName": "string or empty",
    "opposingParty": "string or empty",
    "state": "string or empty",
    "matterType": "string or empty",
    "summary": "concise summary",
    "urgency": "string or empty",
    "representationNeeded": "string or empty",
    "existingAttorney": "string or empty",
    "businessOrPersonal": "Business | Personal | empty",
    "desiredOutcome": "string or empty",
    "preferredContactMethod": "string or empty",
    "preferredConsultationTime": "string or empty"
  }
}`;
