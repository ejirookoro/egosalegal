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
  complexityTier: ComplexityTier; // Server-side automated routing — never displayed to users
  deliverables: string;
  turnaround: string;
  supportsTxSosFiling?: boolean;
  recommendsNotary?: boolean;
  engageTrack: string; // Maps into /engage?track=...&fromDoc=... when user wants full firm counsel
  description: string;
  includedHighlights: string[];
  fields: DocumentFormField[];
}

export interface DocumentAddOn {
  id: string;
  name: string;
  description: string;
  pricingType: "flat" | "percent";
  amount: number;
  badge?: string;
}

/**
 * Publicly visible add-ons strictly for Self-Serve Document Studio checkout.
 * All attorney-led review, custom drafting, and representation rates are gated inside /engage.
 */
export const DOCUMENT_ADDONS: DocumentAddOn[] = [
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
    badge: "TX Statutory Pass-Through",
  },
];

export const SELF_SERVE_MEMBERSHIP = {
  id: "unlimited_business_pass",
  name: "Egosa Self-Serve Business Document Pass",
  monthlyPrice: 49,
  annualPrice: 399,
  description:
    "Unlimited self-serve commercial & business document generation (.doc + .pdf), saved clause profiles, and priority 14-day upgrade credit when engaging Egosa Legal PLLC counsel.",
};

/**
 * Publicly visible practice areas for custom firm engagement (zero public firm fees — routed through /engage).
 */
export const PUBLIC_ENGAGEMENT_PRACTICE_TRACKS = [
  {
    id: "attorney_review_upgrade",
    title: "Attorney Review & Sign-Off on Self-Serve Document",
    category: "Document Review & Upgrade",
    summary:
      "Have a licensed Egosa Legal PLLC attorney review, customize risk allocation, and provide a written sign-off memo on your self-serve document—or upgrade to full custom drafting with 100% 14-day self-serve fee credit.",
    highlights: [
      "Direct line-by-line review by Texas counsel",
      "Written risk & enforceability sign-off memo",
      "100% 14-day self-serve fee credit toward bespoke firm drafting",
    ],
  },
  {
    id: "business_formation",
    title: "Business & Entity Formation (LLC, Series LLC, Corp & Governance)",
    category: "Corporate & Formation",
    summary:
      "Attorney-structured Texas LLCs, Series LLC asset-protection cells, C-Corps/S-Corps, multi-member operating agreements, founder equity, DBAs, and foreign qualifications.",
    highlights: [
      "Tailored multi-founder buyout & voting governance",
      "Texas SOS Certificate of Formation & EIN coordination",
      "Startup & investor-ready formation packages",
    ],
  },
  {
    id: "commercial_contracts",
    title: "Bespoke Commercial Contracts, Review & Counterparty Redlines",
    category: "Contracts & Deals",
    summary:
      "Attorney-drafted MSAs, SaaS/vendor agreements, executive & equity agreements, multi-document contract playbooks, and redline review of counterparty agreements.",
    highlights: [
      "Redlined Word (.docx) + plain-English risk memo",
      "Tailored indemnity, IP, and liability cap structuring",
      "Turnaround aligned with commercial deal deadlines",
    ],
  },
  {
    id: "real_estate",
    title: "Real Estate Transactions, Commercial Leases & Investor Counsel",
    category: "Real Estate Law",
    summary:
      "Commercial retail/office lease drafting & NNN/guaranty review, purchase & sale contract/title review, seller-financing loan suites, and county-recordable Texas deeds.",
    highlights: [
      "Commercial NNN/CAM & personal guaranty protection",
      "TREC & commercial PSA closing & title objection counsel",
      "Warranty, Transfer on Death (TODD) & Lady Bird deeds",
    ],
  },
  {
    id: "estate_probate",
    title: "Estate Planning, Revocable Living Trusts & Texas Probate",
    category: "Wealth, Family & Probate",
    summary:
      "Individual and married-couple Wills, probate-avoidance Revocable Living Trust suites, Texas incapacity POAs, Muniment of Title, Heirship Affidavits, and Independent Probate Administration.",
    highlights: [
      "Texas homestead exemption preservation in Living Trusts",
      "Minor children guardianship & family wealth protection",
      "Streamlined uncontested Texas probate administration",
    ],
  },
  {
    id: "asset_ip_disputes",
    title: "Asset Protection, Trademarks, Employment & Pre-Litigation",
    category: "Risk, IP & Disputes",
    summary:
      "Holding/operating subsidiary liability shields, USPTO federal trademark filings, Texas employee handbooks, Ch. 38 attorney demand letters, Ch. 53 mechanic's liens, and partner buyouts.",
    highlights: [
      "Proactive multi-entity liability separation",
      "Formal attorney letterhead Ch. 38 demand & cease-and-desist notices",
      "Partner buyout & mutual settlement agreements",
    ],
  },
  {
    id: "outside_general_counsel",
    title: "Monthly Outside General Counsel (Ongoing Retainer)",
    category: "Fractional General Counsel",
    summary:
      "Dedicated monthly legal support for growing San Antonio and Texas companies needing predictable ongoing contract turnarounds, employment/IP guidance, and executive counsel.",
    highlights: [
      "Predictable monthly scope matched to your deal volume",
      "Priority turnaround on commercial contracts & governance",
      "Includes complimentary Self-Serve Document Studio access",
    ],
  },
];

export const SELF_SERVE_DOCUMENTS: SelfServeDocumentItem[] = [
  {
    id: "nda-mutual-oneway",
    name: "Non-Disclosure Agreement (Mutual or One-Way)",
    category: "Commercial Contracts",
    price: 49,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "commercial_contracts",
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
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    engageTrack: "business_formation",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    engageTrack: "business_formation",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    engageTrack: "business_formation",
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
    complexityTier: "tier3",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    supportsTxSosFiling: true,
    engageTrack: "business_formation",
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
  {
    id: "independent-contractor-agreement",
    name: "Independent Contractor & IP Assignment Agreement",
    category: "Commercial Contracts",
    price: 79,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "commercial_contracts",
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
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "commercial_contracts",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "commercial_contracts",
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
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "commercial_contracts",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "asset_ip_disputes",
    description:
      "Dual compliance bundle: Website/SaaS Terms of Use (arbitration/class-action waiver, DMCA, acceptable use, warranty disclaimers) plus a Privacy Policy aligned with the Texas Data Privacy and Security Act (TDPSA).",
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
        placeholder: "e.g. B2B SaaS analytics dashboard with subscription billing",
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
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    engageTrack: "commercial_contracts",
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
  {
    id: "tx-residential-lease",
    name: "Texas Residential Lease Agreement (Landlord-Protective)",
    category: "Real Estate & Property",
    price: 89,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "real_estate",
    description:
      "Comprehensive Texas Property Code Ch. 92 compliant residential lease covering rent, late fees, security deposit accounting, repair notice rules, landlord entry rights, and eviction disclosures.",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "real_estate",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    engageTrack: "real_estate",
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
  {
    id: "tx-last-will-testament",
    name: "Texas Last Will & Testament + Self-Proving Affidavit",
    category: "Estate Planning & Personal",
    price: 149,
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    engageTrack: "estate_probate",
    description:
      "Texas Estates Code compliant Last Will & Testament featuring Independent Administration (avoiding court bond & ongoing court supervision), specific/residuary bequests, minor guardianship nomination, and statutory Self-Proving Affidavit.",
    includedHighlights: [
      "Tex. Est. Code § 401.001 Independent Executor clause (waiving bond)",
      "Tex. Est. Code § 251.104 Self-Proving Affidavit",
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
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    engageTrack: "estate_probate",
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
    complexityTier: "tier3",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    recommendsNotary: true,
    engageTrack: "estate_probate",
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
  {
    id: "tx-demand-letter-ch38",
    name: "Formal Payment / Breach of Contract Demand Letter (TX Ch. 38)",
    category: "Notices & Pre-Litigation",
    price: 79,
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "asset_ip_disputes",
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
    complexityTier: "tier1",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "asset_ip_disputes",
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
    complexityTier: "tier2",
    deliverables: "Editable Word (.doc) + Print-Ready (.pdf)",
    turnaround: "Instant Download",
    engageTrack: "asset_ip_disputes",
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

  const coveredByPass =
    membershipApplied &&
    (doc.category === "Business & Entity" || doc.category === "Commercial Contracts");
  const effectiveBasePrice = coveredByPass ? 0 : doc.price;

  const addOnsBreakdown: { id: string; name: string; price: number }[] = [];
  for (const addOnId of params.selectedAddOnIds) {
    const def = DOCUMENT_ADDONS.find((a) => a.id === addOnId);
    if (!def) continue;
    if (def.id === "tx_sos_filing" && !doc.supportsTxSosFiling) continue;

    const price =
      def.pricingType === "percent"
        ? Math.round(doc.price * def.amount)
        : def.amount;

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
