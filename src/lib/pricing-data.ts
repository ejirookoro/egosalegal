export type ComplexityTier = "tier1" | "tier2" | "tier3";

export type SelfServeCategory =
  | "Business & Entity"
  | "Commercial Contracts"
  | "Real Estate & Property"
  | "Estate Planning & Personal"
  | "Notices & Pre-Litigation";

export interface DocumentFormField {
  key: string;
  label: string;
  placeholder: string;
  type?: "text" | "textarea" | "date" | "select";
  options?: string[];
  required?: boolean;
}

export interface SelfServeDocumentItem {
  id: string;
  name: string;
  category: SelfServeCategory;
  price: number;
  attorneyDraftPrice: number;
  complexityTier: ComplexityTier; // Server-side automated routing — never displayed as AI model tier
  deliverables: string;
  turnaround: string;
  supportsTxSosFiling?: boolean;
  recommendsNotary?: boolean;
  description: string;
  includedHighlights: string[];
  fields: DocumentFormField[];
}

export interface DocumentAddOn {
  id: string;
  name: string;
  description: string;
  pricingType: "flat" | "percent";
  amount: number; // USD if flat, decimal (e.g. 0.30) if percent
  badge?: string;
}

export interface FeeScheduleLineItem {
  id: string;
  subArea: string;
  service: string;
  billingBasis: "Flat Fee" | "Package Flat Fee" | "Monthly Retainer" | "Hourly" | "Pass-Through / %";
  deliverable: string;
  priceDisplay: string;
  numericFee?: number;
  turnaroundOrScope: string;
  notes: string;
  selfServeId?: string;
  isNewlyAdded?: boolean;
}

export interface FeeScheduleCategory {
  id: string;
  title: string;
  subtitle: string;
  items: FeeScheduleLineItem[];
}

export const DOCUMENT_ADDONS: DocumentAddOn[] = [
  {
    id: "attorney_review",
    name: "Attorney Review & Written Sign-Off Memo",
    description:
      "A licensed Egosa Legal PLLC attorney reviews your generated document, customizes risk clauses, and provides a brief compliance memo within 1–2 business days.",
    pricingType: "flat",
    amount: 195,
    badge: "Most Popular",
  },
  {
    id: "rush_priority",
    name: "Expedited Priority Processing (24-Hour Queue)",
    description:
      "Prioritizes attorney review, filing coordination, or bespoke clause verification within 24 business hours (+30% standard firm rush surcharge).",
    pricingType: "percent",
    amount: 0.3,
  },
  {
    id: "ron_notary",
    name: "Remote Online Notarization (RON) Coordination",
    description:
      "Coordinates Texas-compliant Remote Online Notarization for deeds, powers of attorney, affidavits, and self-proving estate instruments.",
    pricingType: "flat",
    amount: 35,
  },
  {
    id: "tx_sos_filing",
    name: "Texas Secretary of State Statutory Filing Pass-Through",
    description:
      "Covers the mandatory $300 Texas Secretary of State Certificate of Formation statutory filing fee when submitting a new Texas LLC or Corporation.",
    pricingType: "flat",
    amount: 300,
    badge: "TX Statutory Fee",
  },
];

export const SELF_SERVE_MEMBERSHIP = {
  id: "unlimited_business_pass",
  name: "Egosa Self-Serve Business Document Pass",
  monthlyPrice: 49,
  annualPrice: 399,
  description:
    "Unlimited self-serve commercial & business document generation (.docx + .pdf), saved clause profiles, and 15% preferred credit toward Attorney Review or Flat-Fee Drafting.",
};

export const SELF_SERVE_DOCUMENTS: SelfServeDocumentItem[] = [
  // ================= BUSINESS & ENTITY =================
  {
    id: "nda-mutual-oneway",
    name: "Non-Disclosure Agreement (Mutual or One-Way)",
    category: "Commercial Contracts",
    price: 49,
    attorneyDraftPrice: 350,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Texas-compliant confidentiality and trade-secret protection agreement for prospective partnerships, vendor evaluations, investor discussions, or contractor onboarding.",
    includedHighlights: [
      "Mutual or unilateral confidentiality structure",
      "Texas Uniform Trade Secrets Act (TUTSA) carve-outs",
      "Injunctive relief & return/destruction of materials clause",
    ],
    fields: [
      {
        key: "ndaType",
        label: "Confidentiality Structure",
        placeholder: "Select type",
        type: "select",
        options: ["Mutual (Both Parties Disclosing)", "One-Way (Single Disclosing Party)"],
        required: true,
      },
      {
        key: "partyOneName",
        label: "First Party / Disclosing Company Legal Name",
        placeholder: "e.g. Lone Star Ventures LLC",
        required: true,
      },
      {
        key: "partyTwoName",
        label: "Second Party / Receiving Party Legal Name",
        placeholder: "e.g. Apex Software Partners Inc.",
        required: true,
      },
      {
        key: "businessPurpose",
        label: "Permitted Business Purpose",
        placeholder: "e.g. Evaluating a potential software development & joint marketing partnership",
        required: true,
      },
      {
        key: "termYears",
        label: "Confidentiality Duration",
        placeholder: "Select duration",
        type: "select",
        options: ["2 Years (Trade Secrets Indefinite)", "3 Years (Trade Secrets Indefinite)", "5 Years (Trade Secrets Indefinite)"],
        required: true,
      },
    ],
  },
  {
    id: "single-member-llc-oa",
    name: "Texas Single-Member LLC Company Agreement",
    category: "Business & Entity",
    price: 99,
    attorneyDraftPrice: 600,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    description:
      "Texas Business Organizations Code (TBOC) Company / Operating Agreement establishing liability separation, banking authority, capital ledger, and succession rules.",
    includedHighlights: [
      "Tailored to Texas Business Organizations Code Title 3",
      "Corporate veil protection & banking signing resolution",
      "Member-managed or manager-managed governance election",
    ],
    fields: [
      {
        key: "companyName",
        label: "Texas LLC Full Legal Name",
        placeholder: "e.g. Alamo Ridge Holdings LLC",
        required: true,
      },
      {
        key: "memberName",
        label: "Sole Member Full Legal Name",
        placeholder: "e.g. Jordan Reyes",
        required: true,
      },
      {
        key: "principalAddress",
        label: "Principal Office Address (Texas)",
        placeholder: "e.g. 100 E Houston St, Suite 400, San Antonio, TX 78205",
        required: true,
      },
      {
        key: "managementStyle",
        label: "Management Structure",
        placeholder: "Select structure",
        type: "select",
        options: ["Member-Managed", "Manager-Managed"],
        required: true,
      },
      {
        key: "initialCapital",
        label: "Initial Capital Contribution ($)",
        placeholder: "e.g. $5,000.00 cash contribution",
        required: true,
      },
    ],
  },
  {
    id: "multi-member-llc-oa",
    name: "Multi-Member LLC Operating & Buy-Sell Agreement",
    category: "Business & Entity",
    price: 199,
    attorneyDraftPrice: 1850,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    description:
      "Comprehensive multi-owner Texas LLC Company Agreement covering ownership percentages, voting thresholds, tax allocations, transfer restrictions, deadlock resolution, and buyout triggers.",
    includedHighlights: [
      "Capital contributions, profit/loss distributions & tax representative",
      "Major-decision unanimous vs. majority voting guardrails",
      "Right of first refusal, death/disability & voluntary exit buyout formula",
    ],
    fields: [
      {
        key: "companyName",
        label: "LLC Full Legal Name",
        placeholder: "e.g. Riverwalk Medical Group LLC",
        required: true,
      },
      {
        key: "membersList",
        label: "Members & Ownership Percentages",
        placeholder: "e.g. Taylor Brooks (60%), Morgan Patel (40%)",
        type: "textarea",
        required: true,
      },
      {
        key: "managementStyle",
        label: "Management & Voting Threshold for Major Decisions",
        placeholder: "Select threshold",
        type: "select",
        options: [
          "Member-Managed (Unanimous Approval Over $10,000)",
          "Manager-Managed (Supermajority 66.7% Major Decisions)",
          "Member-Managed (Majority 51% Standard / Unanimous Equity Changes)",
        ],
        required: true,
      },
      {
        key: "principalCounty",
        label: "Texas Governing Venue County",
        placeholder: "e.g. Bexar County, Texas",
        required: true,
      },
    ],
  },
  {
    id: "corporate-bylaws-resolutions",
    name: "Corporate Bylaws & Organizational Board Resolutions",
    category: "Business & Entity",
    price: 129,
    attorneyDraftPrice: 850,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    description:
      "Complete Texas C-Corp or S-Corp Bylaws paired with Initial Written Consent of Directors adopting officers, share issuance authority, fiscal year, and bank account resolutions.",
    includedHighlights: [
      "Board of Directors quorum, notice, and written consent procedures",
      "Officer roles (President/CEO, Treasurer, Secretary) & indemnification",
      "Initial organizational banking & stock certificate authorization",
    ],
    fields: [
      {
        key: "companyName",
        label: "Corporation Legal Name",
        placeholder: "e.g. Tegmine Technologies, Inc.",
        required: true,
      },
      {
        key: "directorsAndOfficers",
        label: "Initial Directors & Officers",
        placeholder: "e.g. Alex Chen (Director, President & CEO); Samira Khan (Secretary & Treasurer)",
        type: "textarea",
        required: true,
      },
      {
        key: "authorizedShares",
        label: "Authorized Common Shares & Par Value",
        placeholder: "e.g. 10,000,000 shares of Common Stock, $0.0001 par value",
        required: true,
      },
    ],
  },
  {
    id: "series-llc-master-packet",
    name: "Texas Series LLC Master Company Agreement & Cell Schedule",
    category: "Business & Entity",
    price: 249,
    attorneyDraftPrice: 1650,
    complexityTier: "tier3",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    description:
      "Asset-protection Master Company Agreement under Tex. Bus. Org. Code § 101.601+ enabling segregated protected series cells for real estate investors and multi-venture holdings.",
    includedHighlights: [
      "TBOC Subchapter M statutory notice & separate asset recordkeeping rules",
      "Protected Series Designation Annex (Series A, Series B, etc.)",
      "Cross-liability firewall covenants between parent LLC and each series",
    ],
    fields: [
      {
        key: "companyName",
        label: "Master Series LLC Legal Name",
        placeholder: "e.g. Bexar Capital Properties Series LLC",
        required: true,
      },
      {
        key: "memberName",
        label: "Managing Member(s) & Ownership",
        placeholder: "e.g. Avery Collins (100%)",
        required: true,
      },
      {
        key: "initialSeriesAssets",
        label: "Initial Protected Series & Segregated Properties/Assets",
        placeholder: "e.g. Series A: 412 Pearl Pkwy Duplex; Series B: 890 Blanco Rd Fourplex",
        type: "textarea",
        required: true,
      },
    ],
  },

  // ================= COMMERCIAL CONTRACTS =================
  {
    id: "independent-contractor-agreement",
    name: "Independent Contractor & IP Assignment Agreement",
    category: "Commercial Contracts",
    price: 79,
    attorneyDraftPrice: 650,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Protects your business when engaging 1099 contractors, consultants, designers, or developers—with ironclad work-made-for-hire + present IP assignment, confidentiality, and tax classification safeguards.",
    includedHighlights: [
      "Explicit 1099 independent contractor tax & control representations",
      "Present assignment of all Intellectual Property & deliverables",
      "Confidentiality, non-solicitation, invoice milestones & termination",
    ],
    fields: [
      {
        key: "clientCompany",
        label: "Hiring Company Legal Name",
        placeholder: "e.g. Summit Digital Studio LLC",
        required: true,
      },
      {
        key: "contractorName",
        label: "Contractor / Consultant Legal Name",
        placeholder: "e.g. Devon Morales (or Morales Creative LLC)",
        required: true,
      },
      {
        key: "servicesScope",
        label: "Scope of Services & Deliverables",
        placeholder: "e.g. Full-stack web application development, UI assets, and documentation",
        type: "textarea",
        required: true,
      },
      {
        key: "compensationTerms",
        label: "Compensation & Payment Schedule",
        placeholder: "e.g. $4,500 flat fee ($2,250 upon signing, $2,250 upon acceptance) Net 15",
        required: true,
      },
    ],
  },
  {
    id: "statement-of-work-sow",
    name: "Commercial Statement of Work (SOW)",
    category: "Commercial Contracts",
    price: 69,
    attorneyDraftPrice: 550,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Structured project Statement of Work defining deliverables, acceptance testing criteria, milestone billing, change-order controls, and timeline assumptions.",
    includedHighlights: [
      "Clear deliverable acceptance window (deemed accepted if not rejected)",
      "Written Change Order requirement to prevent unpaid scope creep",
      "Works standalone or under an existing Master Services Agreement",
    ],
    fields: [
      {
        key: "providerName",
        label: "Service Provider Name",
        placeholder: "e.g. Hill Country Advisory LLC",
        required: true,
      },
      {
        key: "clientName",
        label: "Customer / Client Name",
        placeholder: "e.g. Brazos Logistics Corp.",
        required: true,
      },
      {
        key: "projectDeliverables",
        label: "Project Scope, Phases & Timeline",
        placeholder: "e.g. Phase 1 Audit (2 weeks), Phase 2 ERP Implementation (4 weeks)",
        type: "textarea",
        required: true,
      },
      {
        key: "feeSchedule",
        label: "Project Fees & Payment Milestones",
        placeholder: "e.g. $12,000 total: 50% kickoff deposit, 25% Phase 1, 25% go-live",
        required: true,
      },
    ],
  },
  {
    id: "master-services-agreement",
    name: "Master Services Agreement (B2B Commercial MSA)",
    category: "Commercial Contracts",
    price: 179,
    attorneyDraftPrice: 2250,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Reusable B2B commercial framework governing ongoing client or vendor engagements—covering limitation of liability caps, indemnification, warranties, IP ownership, payment interest, and Texas dispute venue.",
    includedHighlights: [
      "Consequential damages waiver & mutual/fee-based liability cap",
      "Background IP retention vs. custom client deliverable ownership",
      "Late payment remedies, cure periods & Bexar County, TX venue",
    ],
    fields: [
      {
        key: "providerName",
        label: "Service Provider Legal Name",
        placeholder: "e.g. Egosa Enterprise Consulting LLC",
        required: true,
      },
      {
        key: "customerName",
        label: "Client / Counterparty Legal Name",
        placeholder: "e.g. Trinity Healthcare Systems LLC",
        required: true,
      },
      {
        key: "liabilityCap",
        label: "Limitation of Liability Cap",
        placeholder: "Select cap",
        type: "select",
        options: [
          "12 Months Preceding Fees Paid",
          "Total Fees Paid Under Applicable SOW",
          "Fixed Cap ($100,000)",
        ],
        required: true,
      },
      {
        key: "paymentNetDays",
        label: "Invoice Payment Terms",
        placeholder: "Select terms",
        type: "select",
        options: ["Net 15 Days", "Net 30 Days", "Due Upon Receipt"],
        required: true,
      },
    ],
  },
  {
    id: "offer-letter-employment",
    name: "Texas At-Will Offer Letter & Confidentiality Agreement",
    category: "Commercial Contracts",
    price: 79,
    attorneyDraftPrice: 750,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Texas-compliant employee offer letter paired with an Employee Proprietary Information, Inventions, and Confidentiality Agreement.",
    includedHighlights: [
      "Clear Texas at-will employment & FLSA exempt/non-exempt classification",
      "Compensation, bonus eligibility, benefits & start contingencies",
      "Integrated confidentiality & company IP ownership covenant",
    ],
    fields: [
      {
        key: "employerName",
        label: "Employer Legal Name",
        placeholder: "e.g. Veridian Solutions LLC",
        required: true,
      },
      {
        key: "employeeName",
        label: "Candidate Full Name",
        placeholder: "e.g. Riley Thompson",
        required: true,
      },
      {
        key: "jobTitleAndStatus",
        label: "Job Title & Exempt/Non-Exempt Classification",
        placeholder: "e.g. Senior Operations Manager (Full-Time, Exempt)",
        required: true,
      },
      {
        key: "salaryAndStart",
        label: "Base Salary / Hourly Rate & Target Start Date",
        placeholder: "e.g. $95,000/year annualized, paid bi-weekly; Start Date: Jan 15, 2027",
        required: true,
      },
    ],
  },
  {
    id: "website-terms-privacy-dpa",
    name: "Website / SaaS Terms of Service & Texas TDPSA Privacy Policy",
    category: "Commercial Contracts",
    price: 149,
    attorneyDraftPrice: 1150,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Dual compliance bundle: Website/SaaS Terms of Use (arbitration/class-action waiver, DMCA, AI/acceptable use, warranty disclaimers) plus a Privacy Policy aligned with the Texas Data Privacy and Security Act (TDPSA).",
    includedHighlights: [
      "Texas Data Privacy and Security Act (TDPSA) consumer rights notice",
      "SaaS subscription billing, acceptable use & limitation of liability",
      "Binding arbitration & class-action waiver provision",
    ],
    fields: [
      {
        key: "companyName",
        label: "Operating Company Legal Name",
        placeholder: "e.g. NovaCloud Analytics LLC",
        required: true,
      },
      {
        key: "websiteDomain",
        label: "Website / Application Domain & Contact Email",
        placeholder: "e.g. https://novacloud.io • privacy@novacloud.io",
        required: true,
      },
      {
        key: "productDescription",
        label: "Platform / E-Commerce / Service Summary",
        placeholder: "e.g. B2B SaaS analytics dashboard with Stripe subscription billing",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    id: "promissory-note-bill-of-sale",
    name: "Secured Promissory Note or Commercial Bill of Sale",
    category: "Commercial Contracts",
    price: 69,
    attorneyDraftPrice: 550,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    description:
      "Enforceable Texas Promissory Note (compliant with Texas usury caps, maturity schedule, default acceleration & attorney's fees) or Equipment/Asset Bill of Sale with title warranties.",
    includedHighlights: [
      "Texas Finance Code statutory interest & usury compliance",
      "Acceleration upon uncured default & collection fee recovery",
      "Optional collateral / asset transfer warranty schedule",
    ],
    fields: [
      {
        key: "instrumentType",
        label: "Instrument Type",
        placeholder: "Select instrument",
        type: "select",
        options: ["Texas Promissory Note (Loan / Repayment)", "Commercial Asset / Equipment Bill of Sale"],
        required: true,
      },
      {
        key: "lenderOrSeller",
        label: "Lender / Seller Full Legal Name",
        placeholder: "e.g. Pecan Street Capital LLC",
        required: true,
      },
      {
        key: "borrowerOrBuyer",
        label: "Borrower / Buyer Full Legal Name",
        placeholder: "e.g. Oakwood Construction Services LLC",
        required: true,
      },
      {
        key: "amountAndTerms",
        label: "Principal Amount / Purchase Price & Repayment or Asset Details",
        placeholder: "e.g. $35,000 principal at 8.0% per annum, 24 monthly installments starting Feb 1",
        type: "textarea",
        required: true,
      },
    ],
  },

  // ================= REAL ESTATE & PROPERTY =================
  {
    id: "tx-residential-lease",
    name: "Texas Residential Lease Agreement (Landlord-Protective)",
    category: "Real Estate & Property",
    price: 89,
    attorneyDraftPrice: 550,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Comprehensive Texas Property Code Ch. 92 compliant residential lease covering rent, late fees, security deposit accounting, repair notice rules, landlord lien/entry rights, and lockout/eviction disclosures.",
    includedHighlights: [
      "Mandatory Tex. Prop. Code § 92.056 landlord repair & remedy notices",
      "Compliant Texas late fee structure, security deposit & pet rules",
      "Subletting prohibition, HOA compliance & holdover rent protection",
    ],
    fields: [
      {
        key: "landlordName",
        label: "Landlord / Property Holding LLC Name",
        placeholder: "e.g. Cibolo Creek Rentals LLC",
        required: true,
      },
      {
        key: "tenantNames",
        label: "Tenant Full Name(s)",
        placeholder: "e.g. Cameron Diaz & Blake Foster",
        required: true,
      },
      {
        key: "propertyAddress",
        label: "Leased Property Street Address (Texas)",
        placeholder: "e.g. 2145 Broadway, Unit 3B, San Antonio, TX 78215",
        required: true,
      },
      {
        key: "rentAndDeposit",
        label: "Monthly Rent, Security Deposit & Lease Dates",
        placeholder: "e.g. $2,150/mo rent, $2,150 deposit; 12-month term starting Jan 1, 2027",
        required: true,
      },
    ],
  },
  {
    id: "tx-commercial-lease",
    name: "Texas Commercial Office / Retail Lease Agreement",
    category: "Real Estate & Property",
    price: 189,
    attorneyDraftPrice: 1650,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Commercial property lease under Texas Property Code Ch. 93 structuring Base Rent, NNN / CAM operating expenses, permitted use, build-out / tenant improvements, insurance, and Personal Guaranty schedule.",
    includedHighlights: [
      "Gross, Modified Gross, or Triple-Net (NNN / CAM) expense structure",
      "HVAC/structural maintenance allocation & insurance endorsements",
      "Optional Personal Guaranty & Tex. Prop. Code Ch. 93 lockout/default remedies",
    ],
    fields: [
      {
        key: "landlordName",
        label: "Commercial Landlord Legal Name",
        placeholder: "e.g. Stone Oak Plaza Partners LP",
        required: true,
      },
      {
        key: "tenantCompany",
        label: "Commercial Tenant Entity Name",
        placeholder: "e.g. Artisan Roasters SA LLC",
        required: true,
      },
      {
        key: "premisesAndTerm",
        label: "Suite Address, Approx. Sq. Ft. & Term",
        placeholder: "e.g. 18402 US-281 N, Suite 104 (2,200 RSF) • 60-Month Initial Term",
        required: true,
      },
      {
        key: "rentStructure",
        label: "Base Rent, Lease Type (NNN / Gross) & Permitted Use",
        placeholder: "e.g. $4,800/mo Base Rent + NNN ($6.50/SF est.); Specialty cafe & retail",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    id: "tx-property-deed-todd",
    name: "Texas Property Deed (Warranty Deed or Transfer on Death Deed)",
    category: "Real Estate & Property",
    price: 119,
    attorneyDraftPrice: 550,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    description:
      "County-recordable Texas General Warranty Deed, Special Warranty Deed (e.g., transferring investment property into an LLC), or Texas Statutory Transfer on Death Deed (Tex. Est. Code Ch. 114) to pass real estate outside probate.",
    includedHighlights: [
      "Formatted with mandatory Texas Prop. Code § 11.008 confidentiality header",
      "County clerk recording margins, Grantor/Grantee addresses & notary block",
      "Includes County Recording Checklist (must record prior to death for TODD)",
    ],
    fields: [
      {
        key: "deedType",
        label: "Texas Deed Instrument Type",
        placeholder: "Select deed type",
        type: "select",
        options: [
          "General Warranty Deed",
          "Special Warranty Deed (e.g. Transfer to LLC)",
          "Texas Revocable Transfer on Death Deed (TODD — Probate Avoidance)",
        ],
        required: true,
      },
      {
        key: "grantorName",
        label: "Grantor (Current Owner) Full Name(s) & Marital Status",
        placeholder: "e.g. Robert Alvarez and Maria Alvarez, spouses",
        required: true,
      },
      {
        key: "granteeName",
        label: "Grantee / Designated Beneficiary Name & Mailing Address",
        placeholder: "e.g. Alvarez Family Properties LLC, 510 Paseo Ave, San Antonio, TX 78212",
        required: true,
      },
      {
        key: "legalDescription",
        label: "County & Property Legal Description (Lot/Block/Subdivision)",
        placeholder: "e.g. Bexar County • Lot 14, Block 3, Alamo Heights Subdivision, Unit 2",
        type: "textarea",
        required: true,
      },
    ],
  },

  // ================= ESTATE PLANNING & PERSONAL =================
  {
    id: "tx-last-will-testament",
    name: "Texas Last Will & Testament + Self-Proving Affidavit",
    category: "Estate Planning & Personal",
    price: 149,
    attorneyDraftPrice: 650,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    description:
      "Texas Estates Code compliant Last Will & Testament featuring Independent Administration (avoiding court bond & ongoing court supervision), specific/residuary bequests, minor guardianship nomination, and statutory Self-Proving Affidavit.",
    includedHighlights: [
      "Tex. Est. Code § 401.001 Independent Executor clause (waiving bond)",
      "Tex. Est. Code § 251.104 One-Step / Two-Step Self-Proving Affidavit",
      "Contingent beneficiaries & minor child guardian nomination",
    ],
    fields: [
      {
        key: "testatorName",
        label: "Testator Full Legal Name & Texas County of Residence",
        placeholder: "e.g. Evelyn Grace Carter • Bexar County, Texas",
        required: true,
      },
      {
        key: "familyStatus",
        label: "Marital Status & Children Names (if any)",
        placeholder: "e.g. Married to Marcus Carter; two children: Liam Carter (age 10), Maya Carter (age 7)",
        type: "textarea",
        required: true,
      },
      {
        key: "executors",
        label: "Primary Independent Executor & Alternate Executor",
        placeholder: "e.g. Primary: Marcus Carter; Alternate: Sister, Claire Jennings",
        required: true,
      },
      {
        key: "distributionPlan",
        label: "Asset Distribution & Minor Guardian Nomination",
        placeholder: "e.g. 100% to surviving spouse, otherwise equally to children in contingent trust until age 25; Guardian: Claire Jennings",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    id: "tx-poa-healthcare-bundle",
    name: "Texas Financial POA, Medical POA, Living Will & HIPAA Bundle",
    category: "Estate Planning & Personal",
    price: 119,
    attorneyDraftPrice: 450,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    description:
      "Complete 4-in-1 Texas incapacity protection packet: Statutory Durable Power of Attorney (Tex. Est. Code Ch. 752), Medical Power of Attorney, Directive to Physicians (Living Will), and HIPAA Medical Release.",
    includedHighlights: [
      "Immediate or springing (incapacity-triggered) durable financial powers",
      "Texas Health & Safety Code Ch. 166 Medical POA & Directive to Physicians",
      "Universal HIPAA authorization for designated family/agents",
    ],
    fields: [
      {
        key: "principalName",
        label: "Principal Full Legal Name & Address",
        placeholder: "e.g. Daniel Okafor, 7420 Blanco Rd, San Antonio, TX 78216",
        required: true,
      },
      {
        key: "financialAgent",
        label: "Primary Financial Agent & Successor Agent",
        placeholder: "e.g. Primary: Priya Okafor; Successor: Samuel Okafor",
        required: true,
      },
      {
        key: "medicalAgent",
        label: "Primary Medical Agent & Successor Medical Agent",
        placeholder: "e.g. Primary: Priya Okafor; Successor: Dr. Helen Okafor",
        required: true,
      },
      {
        key: "effectiveTiming",
        label: "Financial Power of Attorney Effective Timing",
        placeholder: "Select timing",
        type: "select",
        options: [
          "Effective Immediately Upon Signing",
          "Springing — Effective Only Upon Certified Physician Incapacity",
        ],
        required: true,
      },
    ],
  },
  {
    id: "tx-revocable-living-trust",
    name: "Texas Revocable Living Trust & Pour-Over Will Starter Suite",
    category: "Estate Planning & Personal",
    price: 299,
    attorneyDraftPrice: 2250,
    complexityTier: "tier3",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    description:
      "Comprehensive probate-avoidance suite: Revocable Living Trust Agreement, Texas Pour-Over Will, Certificate of Trust (Tex. Prop. Code § 114.086), and Schedule A Trust Asset Assignment.",
    includedHighlights: [
      "Private administration upon incapacity or death without probate delay",
      "Texas homestead tax-exemption preservation language for primary residence",
      "Includes Certificate of Trust for banks/title companies + Pour-Over Will",
    ],
    fields: [
      {
        key: "grantors",
        label: "Grantor / Settlor Name(s) (Individual or Spouses)",
        placeholder: "e.g. Christopher Bennett and Elena Bennett",
        required: true,
      },
      {
        key: "trustName",
        label: "Desired Name of Revocable Living Trust",
        placeholder: "e.g. The Bennett Family Revocable Living Trust",
        required: true,
      },
      {
        key: "successorTrustees",
        label: "First & Second Successor Trustees",
        placeholder: "e.g. 1st: Daughter, Sophia Bennett; 2nd: Brother, Thomas Bennett",
        required: true,
      },
      {
        key: "beneficiariesAndSchedule",
        label: "Beneficiaries, Age Milestones & Key Assets for Schedule A",
        placeholder: "e.g. Equal shares to children Sophia & Lucas (outright at age 25); Homestead + brokerage + LLC membership interest",
        type: "textarea",
        required: true,
      },
    ],
  },

  // ================= NOTICES & PRE-LITIGATION =================
  {
    id: "tx-demand-letter-ch38",
    name: "Formal Payment / Breach of Contract Demand Letter (TX Ch. 38)",
    category: "Notices & Pre-Litigation",
    price: 79,
    attorneyDraftPrice: 750,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Structured pre-suit demand notice preserving statutory attorney's-fee recovery presentment under Texas Civil Practice & Remedies Code Chapter 38, setting a clear cure deadline and evidence preservation warning.",
    includedHighlights: [
      "Tex. Civ. Prac. & Rem. Code § 38.002 statutory presentment notice",
      "Itemized principal owed, contract breach summary & cure deadline",
      "Document & electronic evidence spoliation / preservation notice",
    ],
    fields: [
      {
        key: "claimantName",
        label: "Claimant / Creditor Name",
        placeholder: "e.g. Maverick Mechanical Contractors LLC",
        required: true,
      },
      {
        key: "recipientName",
        label: "Recipient / Counterparty Name & Address",
        placeholder: "e.g. Horizon Hospitality Group LLC, 300 Convent St, San Antonio, TX",
        required: true,
      },
      {
        key: "claimAmountAndBasis",
        label: "Amount Demanded ($) & Underlying Contract / Invoice Dates",
        placeholder: "e.g. $18,450 unpaid balance under HVAC Service Agreement dated Aug 12, 2026 (Invoices #104, #109)",
        type: "textarea",
        required: true,
      },
      {
        key: "cureDeadlineDays",
        label: "Payment / Cure Deadline",
        placeholder: "Select deadline",
        type: "select",
        options: ["10 Calendar Days", "14 Calendar Days", "30 Statutory Presentment Days"],
        required: true,
      },
    ],
  },
  {
    id: "cease-and-desist-notice",
    name: "Cease & Desist Notice (IP Infringement, Defamation or Non-Solicit)",
    category: "Notices & Pre-Litigation",
    price: 79,
    attorneyDraftPrice: 750,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Formal Cease & Desist demand addressing unauthorized brand/copyright use, confidentiality or non-solicitation breach, or false business disparagement—requiring written compliance confirmation.",
    includedHighlights: [
      "Specific identification of unlawful conduct & contractual/statutory rights",
      "Written compliance assurance acknowledgment block",
      "Non-waiver of damages & injunctive remedies reservation",
    ],
    fields: [
      {
        key: "senderName",
        label: "Rights Holder / Business Name",
        placeholder: "e.g. Solis Brand Collective LLC",
        required: true,
      },
      {
        key: "infringerName",
        label: "Recipient Name / Entity",
        placeholder: "e.g. Metro Copycat Retail LLC",
        required: true,
      },
      {
        key: "violationSummary",
        label: "Violation Type & Specific Conduct to Cease",
        placeholder: "e.g. Unauthorized use of proprietary product photography and solicitation of protected client accounts",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    id: "mutual-settlement-release",
    name: "Mutual Settlement & Release of Claims Agreement",
    category: "Notices & Pre-Litigation",
    price: 129,
    attorneyDraftPrice: 1150,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    description:
      "Finalizes commercial, contractor, landlord-tenant, or partner disputes cleanly with binding payment terms, mutual general/specific release of claims, non-admission of liability, and confidentiality.",
    includedHighlights: [
      "Condition-precedent release (release effective only upon cleared payment)",
      "Mutual non-disparagement, confidentiality & no-admission clause",
      "Texas law governing clause & attorney's fees for enforcement",
    ],
    fields: [
      {
        key: "partyA",
        label: "First Settling Party Name",
        placeholder: "e.g. Crestview Builders LLC",
        required: true,
      },
      {
        key: "partyB",
        label: "Second Settling Party Name",
        placeholder: "e.g. Westside Plumbing Supply Inc.",
        required: true,
      },
      {
        key: "disputeAndSettlement",
        label: "Dispute Reference & Settlement Payment / Action Terms",
        placeholder: "e.g. Resolves all claims under Subcontract #2026-08 for a one-time settlement payment of $9,500 due within 7 business days",
        type: "textarea",
        required: true,
      },
    ],
  },
];

export const FIRM_FEE_SCHEDULE_CATEGORIES: FeeScheduleCategory[] = [
  {
    id: "attorney-drafted-docs",
    title: "Attorney-Drafted Contracts & Bespoke Legal Suites",
    subtitle:
      "Prepared and reviewed by Egosa Legal PLLC counsel (.docx + .pdf included). 100% of any Self-Serve or Standard draft fee is credited if you upgrade to bespoke counsel within 14 days.",
    items: [
      {
        id: "firm-nda",
        subArea: "Guided Firm Draft",
        service: "Non-Disclosure Agreement (Mutual or One-Way)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$350",
        numericFee: 350,
        turnaroundOrScope: "1 revision round • 2–3 business days",
        notes: "Custom IP carve-outs, non-solicitation, or >$50k deal risk transitions to tailored scope.",
        selfServeId: "nda-mutual-oneway",
      },
      {
        id: "firm-sow",
        subArea: "Guided Firm Draft",
        service: "Basic Statement of Work (SOW)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$550",
        numericFee: 550,
        turnaroundOrScope: "1 revision round • 2–3 business days",
        notes: "Structured milestone & acceptance SOW tied to an existing MSA.",
        selfServeId: "statement-of-work-sow",
      },
      {
        id: "firm-smllc-oa",
        subArea: "Guided Firm Draft",
        service: "Single-Member LLC Operating Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$600",
        numericFee: 600,
        turnaroundOrScope: "1 revision round • 3 business days",
        notes: "Clean Texas banking & liability governance alignment (TX $300 SOS fee separate if forming).",
        selfServeId: "single-member-llc-oa",
      },
      {
        id: "firm-ic",
        subArea: "Guided Firm Draft",
        service: "Independent Contractor or Consulting Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$650",
        numericFee: 650,
        turnaroundOrScope: "1 revision round • 3–4 business days",
        notes: "Includes 1099 classification guardrails and work-product IP assignment.",
        selfServeId: "independent-contractor-agreement",
      },
      {
        id: "firm-offer",
        subArea: "Guided Firm Draft",
        service: "Standard Offer Letter / Basic Employment Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$750",
        numericFee: 750,
        turnaroundOrScope: "1 revision round • 3–4 business days",
        notes: "Texas-compliant at-will terms and baseline employee confidentiality.",
        selfServeId: "offer-letter-employment",
      },
      {
        id: "firm-vendor",
        subArea: "Tailored Attorney Draft",
        service: "Tailored Commercial Service or Vendor Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$1,250",
        numericFee: 1250,
        turnaroundOrScope: "Up to 2 revision rounds • 4–5 business days",
        notes: "Custom commercial risk allocation, warranties, and payment remedies.",
      },
      {
        id: "firm-exec",
        subArea: "Tailored Attorney Draft",
        service: "Custom Employment, Executive, or Equity Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$1,450",
        numericFee: 1450,
        turnaroundOrScope: "Up to 2 revision rounds • 4–5 business days",
        notes: "Covers bonus/commission mechanics, vesting, IP assignment & Texas restrictive covenants.",
      },
      {
        id: "firm-mmllc-oa",
        subArea: "Tailored Attorney Draft",
        service: "Multi-Member Operating or Partnership Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$1,850",
        numericFee: 1850,
        turnaroundOrScope: "Up to 2 revision rounds • 5 business days",
        notes: "Multi-owner voting, capital calls, deadlock resolution, and buy-sell triggers.",
        selfServeId: "multi-member-llc-oa",
      },
      {
        id: "firm-msa",
        subArea: "Tailored Attorney Draft",
        service: "Standard Master Services Agreement (MSA)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$2,250",
        numericFee: 2250,
        turnaroundOrScope: "Up to 2 revision rounds • 5 business days",
        notes: "Comprehensive B2B commercial framework (indemnity, IP, liability caps, termination).",
        selfServeId: "master-services-agreement",
      },
      {
        id: "firm-playbook",
        subArea: "Complex / Bespoke Suite",
        service: "Custom Contract Playbook / Template Suite (Up to 3 Docs)",
        billingBasis: "Flat Fee",
        deliverable: ".docx + .pdf + Negotiation Playbook",
        priceDisplay: "$3,000",
        numericFee: 3000,
        turnaroundOrScope: "Up to 2 revision rounds • 7–10 business days",
        notes: "3 standardized agreements plus fallback positions for scaling sales/procurement teams.",
      },
      {
        id: "firm-founder-gov",
        subArea: "Complex / Bespoke Suite",
        service: "Complex Multi-Founder / Investor Governance Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$3,250",
        numericFee: 3250,
        turnaroundOrScope: "Up to 2 revision rounds • 7–10 business days",
        notes: "Covers preferred returns, vesting cliffs, dilution, drag-along/tag-along & buy-sell waterfalls.",
      },
      {
        id: "firm-enterprise-msa",
        subArea: "Complex / Bespoke Suite",
        service: "Complex / Bespoke Enterprise MSA or Commercial Contract",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$3,500",
        numericFee: 3500,
        turnaroundOrScope: "Up to 2 revision rounds • 7–10 business days",
        notes: "Enterprise SLAs, custom indemnities, security schedules, and deep risk allocation.",
      },
    ],
  },
  {
    id: "contract-review-advisory",
    title: "Commercial Contract Review, Amendments & Negotiation",
    subtitle:
      "Clear redlines, plain-English risk memos, and counterparty negotiation support.",
    items: [
      {
        id: "rev-standard",
        subArea: "Contract Review",
        service: "Review of Standard Commercial Contract (Up to 10 Pages)",
        billingBasis: "Flat Fee",
        deliverable: "Redlined .docx + Risk Memo + .pdf",
        priceDisplay: "$600",
        numericFee: 600,
        turnaroundOrScope: "1 comprehensive review pass • 2–3 business days",
        notes: "Identifies hidden liability traps, IP shifts, auto-renewals, and proposed redlines.",
      },
      {
        id: "rev-complex",
        subArea: "Contract Review",
        service: "Review of Complex / Long-Form Agreement (11+ Pages)",
        billingBasis: "Flat Fee",
        deliverable: "Redlined .docx + Risk Matrix + .pdf",
        priceDisplay: "$1,500",
        numericFee: 1500,
        turnaroundOrScope: "1 comprehensive review pass • 4–5 business days",
        notes: "For enterprise vendor agreements, SaaS/data schedules, and complex commercial deals.",
      },
      {
        id: "rev-amendment",
        subArea: "Amendments",
        service: "Contract Amendment or Addendum Drafting / Review",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$750",
        numericFee: 750,
        turnaroundOrScope: "1 revision round • 2–3 business days",
        notes: "Targeted modification cross-referenced cleanly against the underlying master agreement.",
      },
      {
        id: "rev-advisory",
        subArea: "Advisory & Redlines",
        service: "Live Counterparty Negotiation & Redline Rounds",
        billingBasis: "Hourly",
        deliverable: ".docx Redlines + Counsel Calls",
        priceDisplay: "$325 / hr",
        numericFee: 325,
        turnaroundOrScope: "Billed in 0.1-hr increments",
        notes: "Applies to iterative opposing-counsel negotiations and custom risk advisory.",
      },
    ],
  },
  {
    id: "business-formation-governance",
    title: "Business Formation, Governance & Startup Packages",
    subtitle:
      "Texas Secretary of Statestatutory filing fees ($300 for TX LLC/Corp) and third-party registered agent fees are billed separately at pass-through cost.",
    items: [
      {
        id: "form-llc",
        subArea: "Entity Formation",
        service: "Texas Limited Liability Company (LLC) Formation",
        billingBasis: "Flat Fee",
        deliverable: "Certificate of Formation Prep + Filing + .pdf",
        priceDisplay: "$850",
        numericFee: 850,
        turnaroundOrScope: "+ $300 TX SOS Filing Fee",
        notes: "Attorney-supervised entity structuring, name check, and Texas SOS filing preparation.",
      },
      {
        id: "form-series-llc",
        subArea: "Asset Protection Entity",
        service: "Texas Series LLC Formation & Master Company Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Series Filing + Master OA (.docx/.pdf)",
        priceDisplay: "$1,650",
        numericFee: 1650,
        turnaroundOrScope: "+ $300 TX SOS Filing Fee",
        notes: "Statutory Subchapter M Series notice in Certificate of Formation + protected cell schedule.",
        selfServeId: "series-llc-master-packet",
        isNewlyAdded: true,
      },
      {
        id: "form-corp",
        subArea: "Entity Formation",
        service: "Corporation Formation (Texas or Delaware C-Corp / S-Corp)",
        billingBasis: "Flat Fee",
        deliverable: "Certificate of Formation + Share Setup",
        priceDisplay: "$1,250",
        numericFee: 1250,
        turnaroundOrScope: "+ State Filing Fee ($300 TX)",
        notes: "Capital/share authorization structuring and formation filing preparation.",
      },
      {
        id: "form-partnership",
        subArea: "Entity Formation",
        service: "Partnership Formation (GP / LP / LLP)",
        billingBasis: "Flat Fee",
        deliverable: "Filing Prep + Governance Baseline",
        priceDisplay: "$1,000",
        numericFee: 1000,
        turnaroundOrScope: "+ State Filing Fee",
        notes: "General, Limited, or Limited Liability Partnership registration.",
      },
      {
        id: "form-dba",
        subArea: "Compliance Filing",
        service: "DBA / Assumed Name Certificate (Texas SOS & County)",
        billingBasis: "Flat Fee",
        deliverable: "Form 503 / County Filing + .pdf",
        priceDisplay: "$250",
        numericFee: 250,
        turnaroundOrScope: "+ ~$25 State/County Fee",
        notes: "Registers trade/brand names cleanly for existing LLCs, corporations, or proprietors.",
        isNewlyAdded: true,
      },
      {
        id: "form-foreign",
        subArea: "Multi-State Expansion",
        service: "Foreign Entity Qualification to Transact Business in Texas",
        billingBasis: "Flat Fee",
        deliverable: "TX SOS Application + Good Standing Check",
        priceDisplay: "$750",
        numericFee: 750,
        turnaroundOrScope: "+ TX SOS Statutory Fee",
        notes: "Registers out-of-state (e.g. Delaware/Wyoming) LLCs or Corporations operating in Texas.",
        isNewlyAdded: true,
      },
      {
        id: "gov-bylaws",
        subArea: "Governance Docs",
        service: "Corporate Bylaws & Initial Organizational Resolutions",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$850",
        numericFee: 850,
        turnaroundOrScope: "3–4 business days",
        notes: "Board/officer governance rules; standalone Initial Resolutions available at $450.",
        selfServeId: "corporate-bylaws-resolutions",
      },
      {
        id: "gov-shareholder",
        subArea: "Governance Docs",
        service: "Standard Shareholder or Partnership Agreement",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$1,500",
        numericFee: 1500,
        turnaroundOrScope: "5 business days",
        notes: "Voting thresholds, stock transfer restrictions, and buyout protections.",
      },
      {
        id: "form-ein-agent",
        subArea: "Add-Ons & Maintenance",
        service: "EIN Tax ID Assistance ($200) • Registered Agent Setup ($300)",
        billingBasis: "Flat Fee",
        deliverable: "IRS Confirmation / Agent Filing",
        priceDisplay: "$200 – $300",
        numericFee: 200,
        turnaroundOrScope: "1–2 business days",
        notes: "Annual TX Franchise Tax Public Information Report & Minute Book Maintenance: $450/yr.",
      },
      {
        id: "pkg-a",
        subArea: "Formation Bundle",
        service: "Package A — Basic Business Formation",
        billingBasis: "Package Flat Fee",
        deliverable: "Filing + EIN + Checklist + Consult",
        priceDisplay: "$1,050",
        numericFee: 1050,
        turnaroundOrScope: "+ $300 TX SOS Fee",
        notes: "Includes Certificate of Formation, EIN setup, compliance checklist, and formation consult.",
      },
      {
        id: "pkg-b",
        subArea: "Formation Bundle",
        service: "Package B — Complete LLC Formation",
        billingBasis: "Package Flat Fee",
        deliverable: "Filing + Custom OA + Resolutions (.docx/.pdf)",
        priceDisplay: "$1,950",
        numericFee: 1950,
        turnaroundOrScope: "+ $300 TX SOS Fee",
        notes: "Adds customized Operating Agreement, banking resolutions, and follow-up strategy call.",
      },
      {
        id: "pkg-c",
        subArea: "Formation Bundle",
        service: "Package C — Comprehensive Founder & Governance Suite",
        billingBasis: "Package Flat Fee",
        deliverable: "Full Entity + Founder/Shareholder Suite",
        priceDisplay: "$3,250",
        numericFee: 3250,
        turnaroundOrScope: "+ $300 TX SOS Fee",
        notes: "Complete entity formation, multi-founder governance, IP assignment, and contract roadmap.",
      },
    ],
  },
  {
    id: "real-estate-investors",
    title: "Real Estate Transactions, Leases & Investor Structuring",
    subtitle:
      "Tailored counsel for San Antonio & Texas property owners, commercial tenants, landlords, and real estate investors.",
    items: [
      {
        id: "re-comm-lease-rev",
        subArea: "Commercial Leasing",
        service: "Commercial Lease Review & Personal Guaranty Risk Memo",
        billingBasis: "Flat Fee",
        deliverable: "Redlined .docx + CAM/Guaranty Memo + .pdf",
        priceDisplay: "$1,150",
        numericFee: 1150,
        turnaroundOrScope: "3–4 business days",
        notes: "Analyzes NNN/CAM pass-throughs, HVAC/build-out risk, default traps & personal guarantees.",
      },
      {
        id: "re-comm-lease-draft",
        subArea: "Commercial Leasing",
        service: "Custom Commercial Lease Drafting (Retail / Office / Industrial)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$1,650",
        numericFee: 1650,
        turnaroundOrScope: "Up to 2 revision rounds • 5 business days",
        notes: "Tailored Texas Property Code Ch. 93 commercial lease + guaranty schedule.",
        selfServeId: "tx-commercial-lease",
        isNewlyAdded: true,
      },
      {
        id: "re-res-lease",
        subArea: "Investor Leasing",
        service: "Texas Residential Landlord Lease & Addenda Package",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$550",
        numericFee: 550,
        turnaroundOrScope: "2–3 business days",
        notes: "Tex. Prop. Code Ch. 92 compliant residential lease for single-family & multi-family investors.",
        selfServeId: "tx-residential-lease",
        isNewlyAdded: true,
      },
      {
        id: "re-deeds",
        subArea: "Deeds & Title Transfers",
        service: "Texas Real Estate Deed Preparation (Warranty, Special Warranty, Gift)",
        billingBasis: "Flat Fee",
        deliverable: "Recordable .pdf + .docx + Recording Guide",
        priceDisplay: "$450",
        numericFee: 450,
        turnaroundOrScope: "2–3 business days (+ County Recording Fee)",
        notes: "Ideal for conveying investment properties into holding LLCs or family title transfers.",
        selfServeId: "tx-property-deed-todd",
        isNewlyAdded: true,
      },
      {
        id: "re-todd-ladybird",
        subArea: "Probate-Free Deeds",
        service: "Texas Transfer on Death Deed (TODD) or Enhanced Life Estate (Lady Bird) Deed",
        billingBasis: "Flat Fee",
        deliverable: "Recordable .pdf + .docx",
        priceDisplay: "$550",
        numericFee: 550,
        turnaroundOrScope: "2–3 business days (+ County Recording Fee)",
        notes: "Transfers Texas real estate automatically upon death without court probate while keeping full lifetime control.",
        selfServeId: "tx-property-deed-todd",
        isNewlyAdded: true,
      },
      {
        id: "re-closing-review",
        subArea: "Acquisitions & Closings",
        service: "Real Estate Purchase & Sale Contract + Title Commitment Review",
        billingBasis: "Flat Fee",
        deliverable: "Contract Addendum + Title Objection Memo",
        priceDisplay: "$1,250",
        numericFee: 1250,
        turnaroundOrScope: "Aligned with option/inspection period",
        notes: "Covers TREC or commercial PSA contingencies, earnest money protection, and title exceptions.",
        isNewlyAdded: true,
      },
      {
        id: "re-seller-finance",
        subArea: "Seller Financing",
        service: "Texas Seller Financing Package (Promissory Note, Deed of Trust & Warranty Deed with Vendor's Lien)",
        billingBasis: "Flat Fee",
        deliverable: "Complete Closing Suite (.docx + .pdf)",
        priceDisplay: "$1,450",
        numericFee: 1450,
        turnaroundOrScope: "4–5 business days",
        notes: "Structured for commercial or non-homestead investor seller-financed transactions.",
        isNewlyAdded: true,
      },
    ],
  },
  {
    id: "estate-planning-probate",
    title: "Estate Planning, Wills, Living Trusts & Texas Probate",
    subtitle:
      "Protecting Texas families, business owners, and multi-generational wealth with flat-fee clarity.",
    items: [
      {
        id: "ep-will-single",
        subArea: "Wills & Directives",
        service: "Texas Last Will & Testament (Individual) + Self-Proving Affidavit",
        billingBasis: "Flat Fee",
        deliverable: "Execution-Ready .pdf + .docx",
        priceDisplay: "$650",
        numericFee: 650,
        turnaroundOrScope: "3–4 business days",
        notes: "Includes Independent Administration clause and minor guardianship designations.",
        selfServeId: "tx-last-will-testament",
        isNewlyAdded: true,
      },
      {
        id: "ep-will-couple",
        subArea: "Family Will Bundle",
        service: "Married Couple Complete Will & Incapacity Plan",
        billingBasis: "Package Flat Fee",
        deliverable: "2 Wills + Financial & Medical POAs + Living Wills + HIPAA",
        priceDisplay: "$1,150",
        numericFee: 1150,
        turnaroundOrScope: "5 business days",
        notes: "Complete foundational estate plan for Texas spouses and parents of minor children.",
        isNewlyAdded: true,
      },
      {
        id: "ep-poa-bundle",
        subArea: "Incapacity Planning",
        service: "Texas Statutory Durable Financial POA, Medical POA, Living Will & HIPAA",
        billingBasis: "Flat Fee",
        deliverable: "4-Document Suite (.docx + .pdf)",
        priceDisplay: "$450",
        numericFee: 450,
        turnaroundOrScope: "2–3 business days",
        notes: "Ensures trusted family agents can manage finances and healthcare without court guardianship.",
        selfServeId: "tx-poa-healthcare-bundle",
        isNewlyAdded: true,
      },
      {
        id: "ep-trust-single",
        subArea: "Living Trusts",
        service: "Revocable Living Trust Suite — Individual",
        billingBasis: "Package Flat Fee",
        deliverable: "Trust + Pour-Over Will + POAs + Directives + Homestead Deed",
        priceDisplay: "$2,250",
        numericFee: 2250,
        turnaroundOrScope: "7–10 business days",
        notes: "Avoids court probate privately while preserving Texas homestead protections.",
        selfServeId: "tx-revocable-living-trust",
        isNewlyAdded: true,
      },
      {
        id: "ep-trust-couple",
        subArea: "Living Trusts",
        service: "Revocable Living Trust Suite — Married Couple",
        billingBasis: "Package Flat Fee",
        deliverable: "Joint/Separate Trust + 2 Pour-Over Wills + Full POA/Deed Suite",
        priceDisplay: "$2,950",
        numericFee: 2950,
        turnaroundOrScope: "7–10 business days",
        notes: "Comprehensive family & business-owner wealth transfer plan avoiding multi-property probate.",
        isNewlyAdded: true,
      },
      {
        id: "prob-heirship-sea",
        subArea: "Streamlined Probate",
        service: "Affidavit of Heirship ($750) or Texas Small Estate Affidavit ($1,250)",
        billingBasis: "Flat Fee",
        deliverable: "Court / County Filing Packet",
        priceDisplay: "$750 – $1,250",
        numericFee: 750,
        turnaroundOrScope: "+ County Filing Fees",
        notes: "Cost-effective title clearing and non-administration transfers for qualifying Texas estates (<= $75k personalty).",
        isNewlyAdded: true,
      },
      {
        id: "prob-muniment-indep",
        subArea: "Uncontested Probate",
        service: "Texas Muniment of Title ($2,450) or Independent Administration ($3,500)",
        billingBasis: "Flat Fee",
        deliverable: "Application, Hearing Prep, Oath & Letters Testamentary",
        priceDisplay: "$2,450 – $3,500",
        numericFee: 2450,
        turnaroundOrScope: "+ County Probate Court Costs",
        notes: "Uncontested Texas probate administration; contested probate or creditor disputes billed hourly ($350/hr).",
        isNewlyAdded: true,
      },
    ],
  },
  {
    id: "asset-ip-employment-disputes",
    title: "Asset Protection, Digital/IP, Employment & Civil Disputes",
    subtitle:
      "Proactive risk insulation, M&A/purchase diligence, workplace policies, and decisive pre-litigation advocacy.",
    items: [
      {
        id: "ap-holding",
        subArea: "Asset Protection",
        service: "Holding Company + Operating Subsidiary Liability Shield Package",
        billingBasis: "Package Flat Fee",
        deliverable: "2 Entities + Intercompany IP/Equipment Lease + OAs",
        priceDisplay: "$2,450",
        numericFee: 2450,
        turnaroundOrScope: "+ State Filing Fees",
        notes: "Separates valuable real estate, IP, or equipment from day-to-day operating liabilities.",
        isNewlyAdded: true,
      },
      {
        id: "ip-web-dpa",
        subArea: "Digital, SaaS & Privacy",
        service: "Website Terms of Service & Privacy Policy ($1,150) • IP Assignment & DPA ($1,350)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$1,150 – $1,350",
        numericFee: 1150,
        turnaroundOrScope: "4–5 business days",
        notes: "Aligned with Texas Data Privacy and Security Act (TDPSA) and B2B SaaS contracting.",
        selfServeId: "website-terms-privacy-dpa",
      },
      {
        id: "ip-trademark",
        subArea: "Intellectual Property",
        service: "Federal (USPTO) Trademark Clearance Search & Application Filing",
        billingBasis: "Flat Fee",
        deliverable: "Knockout Search Memo + USPTO TEAS Filing",
        priceDisplay: "$1,250",
        numericFee: 1250,
        turnaroundOrScope: "+ $350/class USPTO Filing Fee",
        notes: "Protects brand names, logos, and taglines nationwide.",
        isNewlyAdded: true,
      },
      {
        id: "emp-handbook-sev",
        subArea: "Employment Basics",
        service: "Texas Employee Handbook ($1,450) • Severance & Release Agreement ($850)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Final .pdf",
        priceDisplay: "$850 – $1,450",
        numericFee: 850,
        turnaroundOrScope: "3–5 business days",
        notes: "At-will workplace policies, wage/PTO rules, OWBPA/ADEA-compliant severance releases.",
        isNewlyAdded: true,
      },
      {
        id: "corp-ma-franchise",
        subArea: "M&A, Franchise & Governance",
        service: "Business Purchase / M&A Review ($2,250) • Franchise FDD Review ($2,250) • Governance Audit ($1,750)",
        billingBasis: "Flat Fee",
        deliverable: "Redlined .docx + Executive Risk Memo",
        priceDisplay: "$1,750 – $2,250",
        numericFee: 2250,
        turnaroundOrScope: "5–7 business days",
        notes: "Business Dissolution & Wind-Down: $1,250; Legal Due Diligence: $325/hr.",
      },
      {
        id: "disp-demand-ch38",
        subArea: "Pre-Litigation & Disputes",
        service: "Formal Attorney Demand Letter / Cease & Desist Notice (TX Ch. 38)",
        billingBasis: "Flat Fee",
        deliverable: "Attorney Letterhead Notice (.pdf + Certified Delivery Copy)",
        priceDisplay: "$750",
        numericFee: 750,
        turnaroundOrScope: "2–3 business days",
        notes: "Demand Letter Defense/Response Memo: $850; TX Ch. 53 Mechanic's Lien Notice/Affidavit: $650.",
        selfServeId: "tx-demand-letter-ch38",
        isNewlyAdded: true,
      },
      {
        id: "disp-settlement-buyout",
        subArea: "Dispute Resolution",
        service: "Mutual Settlement & Release ($1,150) • Partner Buyout / Redemption ($1,850)",
        billingBasis: "Flat Fee",
        deliverable: "Editable .docx + Execution .pdf",
        priceDisplay: "$1,150 – $1,850",
        numericFee: 1150,
        turnaroundOrScope: "3–5 business days",
        notes: "Resolves co-founder, commercial, or property disputes cleanly without prolonged litigation.",
        selfServeId: "mutual-settlement-release",
        isNewlyAdded: true,
      },
    ],
  },
  {
    id: "ogc-consultations",
    title: "Outside General Counsel (Monthly Plans) & Consultations",
    subtitle:
      "Predictable ongoing counsel for growing companies, plus diagnostic strategy consultations credited toward flat-fee engagements retained within 14 days.",
    items: [
      {
        id: "consult-30",
        subArea: "Consultation",
        service: "Focused Legal Strategy Consultation (30 Minutes)",
        billingBasis: "Flat Fee",
        deliverable: "30-Min Attorney Video / Phone Session",
        priceDisplay: "$125",
        numericFee: 125,
        turnaroundOrScope: "100% credited if retained within 14 days",
        notes: "Ideal for targeted contract, formation, real estate, or estate planning scoping.",
      },
      {
        id: "consult-60",
        subArea: "Consultation",
        service: "Comprehensive Legal & Restructuring Consultation (60 Minutes)",
        billingBasis: "Flat Fee",
        deliverable: "60-Min Attorney Session + Action Summary",
        priceDisplay: "$250",
        numericFee: 250,
        turnaroundOrScope: "100% credited if retained within 14 days",
        notes: "Business Restructuring Evaluation with multi-entity diagramming: $450.",
      },
      {
        id: "ogc-essential",
        subArea: "Outside General Counsel",
        service: "Essential OGC Plan (Up to 3 Attorney Hours / Month)",
        billingBasis: "Monthly Retainer",
        deliverable: "Ongoing Contracts, Compliance & Calls",
        priceDisplay: "$750 / mo",
        numericFee: 750,
        turnaroundOrScope: "$250/hr effective • $275/hr overage",
        notes: "Includes unlimited access to Self-Serve Document Portal + priority attorney response.",
      },
      {
        id: "ogc-plus",
        subArea: "Outside General Counsel",
        service: "Business Plus OGC Plan (Up to 6 Attorney Hours / Month)",
        billingBasis: "Monthly Retainer",
        deliverable: "Commercial Drafting, Redlines & Governance",
        priceDisplay: "$1,500 / mo",
        numericFee: 1500,
        turnaroundOrScope: "$250/hr effective • $275/hr overage",
        notes: "Built for active San Antonio & Texas operating companies signing regular vendor/customer deals.",
      },
      {
        id: "ogc-corp",
        subArea: "Outside General Counsel",
        service: "Corporate Counsel OGC Plan (Up to 10 Attorney Hours / Month)",
        billingBasis: "Monthly Retainer",
        deliverable: "Dedicated Counsel, Employment, IP & Deals",
        priceDisplay: "$2,500 / mo",
        numericFee: 2500,
        turnaroundOrScope: "$250/hr effective • $275/hr overage",
        notes: "Priority turnaround across contracts, HR/employment issues, leases, and board governance.",
      },
      {
        id: "ogc-enterprise",
        subArea: "Outside General Counsel",
        service: "Enterprise OGC Plan (Up to 15 Attorney Hours / Month)",
        billingBasis: "Monthly Retainer",
        deliverable: "Executive Legal Department Function",
        priceDisplay: "$4,500 / mo",
        numericFee: 4500,
        turnaroundOrScope: "Priority Executive Access • $275/hr overage",
        notes: "High-volume commercial negotiations, M&A readiness, multi-entity asset protection & compliance.",
      },
      {
        id: "rush-surcharge",
        subArea: "Priority Turnaround",
        service: "Expedited / Rush Delivery (24–48 Business Hours)",
        billingBasis: "Pass-Through / %",
        deliverable: "Priority Attorney Queue (.docx + .pdf)",
        priceDisplay: "+30% of Fee",
        turnaroundOrScope: "Subject to conflict check & docket capacity",
        notes: "Standard hourly rates outside flat-fee scope: $300/hr Corporate/Formation • $325/hr Commercial.",
      },
    ],
  },
];

export function getSelfServeDocumentById(id: string): SelfServeDocumentItem | undefined {
  return SELF_SERVE_DOCUMENTS.find((d) => d.id === id);
}

export interface CalculatedOrderPricing {
  basePrice: number;
  addOnsBreakdown: { id: string; name: string; price: number }[];
  membershipApplied: boolean;
  membershipFee: number;
  subtotal: number;
  total: number;
}

export function calculateDocumentOrderPricing(params: {
  serviceId: string;
  selectedAddOnIds: string[];
  includeMembership?: "none" | "monthly" | "annual";
}): CalculatedOrderPricing {
  const doc = getSelfServeDocumentById(params.serviceId);
  if (!doc) {
    return {
      basePrice: 0,
      addOnsBreakdown: [],
      membershipApplied: false,
      membershipFee: 0,
      subtotal: 0,
      total: 0,
    };
  }

  const membershipMode = params.includeMembership || "none";
  const membershipApplied =
    membershipMode === "monthly" || membershipMode === "annual";
  const membershipFee =
    membershipMode === "monthly"
      ? SELF_SERVE_MEMBERSHIP.monthlyPrice
      : membershipMode === "annual"
      ? SELF_SERVE_MEMBERSHIP.annualPrice
      : 0;

  // If subscribing to the Unlimited Business Pass, commercial/business self-serve doc fee is $0 (covered by pass!)
  const coveredByPass =
    membershipApplied &&
    (doc.category === "Business & Entity" || doc.category === "Commercial Contracts");
  const effectiveBasePrice = coveredByPass ? 0 : doc.price;

  const addOnsBreakdown: { id: string; name: string; price: number }[] = [];
  for (const addOnId of params.selectedAddOnIds) {
    const def = DOCUMENT_ADDONS.find((a) => a.id === addOnId);
    if (!def) continue;
    if (def.id === "tx_sos_filing" && !doc.supportsTxSosFiling) continue;

    let price =
      def.pricingType === "percent"
        ? Math.round(doc.price * def.amount)
        : def.amount;

    // 15% member discount on Attorney Review
    if (membershipApplied && def.id === "attorney_review") {
      price = Math.round(price * 0.85);
    }

    addOnsBreakdown.push({
      id: def.id,
      name: def.name,
      price,
    });
  }

  const addOnsTotal = addOnsBreakdown.reduce((sum, x) => sum + x.price, 0);
  const subtotal = effectiveBasePrice + addOnsTotal;
  const total = subtotal + membershipFee;

  return {
    basePrice: effectiveBasePrice,
    addOnsBreakdown,
    membershipApplied,
    membershipFee,
    subtotal,
    total,
  };
}
