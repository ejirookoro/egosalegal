import crypto from "crypto";

/**
 * STRICTLY SERVER-ONLY MODULE.
 * Never import this file into any "use client" component or public page!
 * Evaluates a prospective client's specific legal use case and computes a tailored
 * Scope & Automated Fee Proposal only when they commit to engaging Egosa Legal PLLC.
 */

export interface UseCaseOptionMetadata {
  trackId: string;
  trackLabel: string;
  scenarios: {
    id: string;
    label: string;
    scopeHint: string;
  }[];
}

interface InternalServerRateRule {
  scenarioId: string;
  trackId: string;
  serviceTitle: string;
  billingBasis: "Flat Fee" | "Package Flat Fee" | "Monthly Retainer";
  baseFee: number;
  deliverables: string;
  turnaroundAndRevisions: string;
  statutoryPassThroughNote: string;
  scopeSummary: string;
  supportsRushSurcharge: boolean;
  supportsSelfServeCredit: boolean;
}

/**
 * Publicly safe scenario labels (contains ZERO dollar figures — safe to send via GET /api/engagement
 * or render as use-case radio buttons before client enters their conflict-check details).
 */
export const PUBLIC_USE_CASE_SCENARIOS: UseCaseOptionMetadata[] = [
  {
    trackId: "attorney_review_upgrade",
    trackLabel: "Attorney Review or Upgrade of Self-Serve Document",
    scenarios: [
      {
        id: "self_serve_attorney_signoff",
        label: "Licensed Attorney Review & Written Sign-Off Memo on My Self-Serve Draft",
        scopeHint: "1–2 business-day line-by-line review, risk customization & sign-off memo",
      },
      {
        id: "upgrade_standard_firm_draft",
        label: "Upgrade Self-Serve Draft to Full Attorney-Drafted Standard Instrument",
        scopeHint: "Applies 100% 14-day self-serve credit toward counsel-drafted NDA, SOW, 1099, Single-Member OA, or POA",
      },
      {
        id: "upgrade_tailored_firm_draft",
        label: "Upgrade Self-Serve Draft to Tailored Multi-Party / Commercial / Will / Lease Counsel",
        scopeHint: "Applies 100% 14-day self-serve credit toward Multi-Member OA, MSA, Commercial Lease, or Will",
      },
      {
        id: "upgrade_complex_suite",
        label: "Upgrade Self-Serve Draft to Complex Living Trust / Series LLC / Founder Governance Suite",
        scopeHint: "Applies 100% 14-day self-serve credit toward full bespoke suite representation",
      },
    ],
  },
  {
    trackId: "business_formation",
    trackLabel: "Business & Entity Formation (Texas & Multi-State)",
    scenarios: [
      {
        id: "form_pkg_a_basic_llc",
        label: "Single-Owner LLC Formation (Certificate of Formation + EIN + Checklist + Consult)",
        scopeHint: "Ideal for solo founders launching a clean Texas LLC",
      },
      {
        id: "form_pkg_b_complete_llc",
        label: "Multi-Member / Investor LLC Formation (Filing + Custom Operating Agreement + Banking Resolutions)",
        scopeHint: "Covers ownership splits, voting guardrails, buyouts & TX SOS filing prep",
      },
      {
        id: "form_series_llc",
        label: "Texas Series LLC Asset-Protection Formation & Master Company Agreement",
        scopeHint: "Segregated Subchapter M protected series cells for real estate or multi-venture owners",
      },
      {
        id: "form_corp_c_or_s",
        label: "Corporation Formation (Texas or Delaware C-Corp / S-Corp + Bylaws & Share Setup)",
        scopeHint: "Structured for startups issuing stock or electing S-Corp taxation",
      },
      {
        id: "form_pkg_c_founder_suite",
        label: "Comprehensive Multi-Founder & Equity Governance Suite",
        scopeHint: "Full entity setup, vesting/shareholder governance, IP assignment & contract roadmap",
      },
      {
        id: "form_foreign_or_dba",
        label: "Out-of-State Foreign Entity Qualification in Texas (or DBA Filing)",
        scopeHint: "Registers an existing Delaware/Wyoming/out-of-state entity to transact business in Texas",
      },
    ],
  },
  {
    trackId: "commercial_contracts",
    trackLabel: "Commercial Contracts (Drafting, Review & Redlines)",
    scenarios: [
      {
        id: "contract_review_standard",
        label: "Attorney Review & Redlines of Counterparty Contract (Up to 10 Pages)",
        scopeHint: "Redlined Word (.docx) + plain-English risk memo",
      },
      {
        id: "contract_review_complex",
        label: "Attorney Review & Risk Matrix for Long-Form / Enterprise Agreement (11+ Pages)",
        scopeHint: "Comprehensive indemnity, IP, data/SLA & liability cap redlines",
      },
      {
        id: "contract_draft_guided",
        label: "Attorney-Drafted Standard Agreement (NDA, SOW, 1099 Contractor, or Offer Letter)",
        scopeHint: "Custom-prepared by counsel with 1 revision round",
      },
      {
        id: "contract_draft_tailored",
        label: "Tailored Commercial Service, Vendor, Executive, or Master Services Agreement (MSA)",
        scopeHint: "Bespoke commercial risk allocation with up to 2 revision rounds",
      },
      {
        id: "contract_draft_playbook",
        label: "Enterprise MSA or Custom Contract Playbook Suite (Up to 3 Templates)",
        scopeHint: "Standardizes customer/vendor contracting + negotiation fallback playbook",
      },
      {
        id: "contract_amendment",
        label: "Targeted Contract Amendment or Addendum",
        scopeHint: "Cross-referenced cleanly against your existing master agreement",
      },
    ],
  },
  {
    trackId: "real_estate",
    trackLabel: "Real Estate, Commercial Leases & Investor Transactions",
    scenarios: [
      {
        id: "re_comm_lease_review",
        label: "Commercial Retail / Office / Warehouse Lease Review & Guaranty Risk Memo",
        scopeHint: "Audits NNN/CAM pass-throughs, HVAC liability, default traps & personal guaranty caps",
      },
      {
        id: "re_comm_lease_draft",
        label: "Custom Commercial Lease Drafting (Texas Property Code Ch. 93)",
        scopeHint: "Landlord- or tenant-tailored commercial lease + guaranty schedule",
      },
      {
        id: "re_res_investor_lease",
        label: "Texas Residential Investor Lease & Addenda Package",
        scopeHint: "Tex. Prop. Code Ch. 92 landlord-protective lease package",
      },
      {
        id: "re_deed_or_todd",
        label: "Texas Deed Preparation (Warranty Deed to LLC, Transfer on Death Deed, or Lady Bird Deed)",
        scopeHint: "County-recordable deed + recording instructions",
      },
      {
        id: "re_closing_psa_review",
        label: "Real Estate Purchase & Sale Contract + Title Commitment Closing Counsel",
        scopeHint: "Protects earnest money, inspection contingencies & title objections",
      },
      {
        id: "re_seller_financing",
        label: "Texas Seller Financing Closing Suite (Note, Deed of Trust & Vendor's Lien Deed)",
        scopeHint: "Complete investor/commercial seller-financed loan & lien instruments",
      },
    ],
  },
  {
    trackId: "estate_probate",
    trackLabel: "Estate Planning, Living Trusts & Texas Probate",
    scenarios: [
      {
        id: "ep_individual_will",
        label: "Individual Texas Will & Self-Proving Affidavit",
        scopeHint: "Independent Executor clause waiving bond + guardianship designations",
      },
      {
        id: "ep_married_will_bundle",
        label: "Married Couple Complete Will, Financial & Medical POA + Living Will Plan",
        scopeHint: "Foundational family & minor-children protection suite for spouses",
      },
      {
        id: "ep_incapacity_poas",
        label: "Texas Incapacity Suite Only (Financial POA, Medical POA, Living Will & HIPAA)",
        scopeHint: "4-document Texas statutory healthcare & financial agent bundle",
      },
      {
        id: "ep_trust_individual",
        label: "Revocable Living Trust Probate-Avoidance Suite (Individual)",
        scopeHint: "Living Trust + Pour-Over Will + POAs + Directives + Homestead Deed",
      },
      {
        id: "ep_trust_couple",
        label: "Revocable Living Trust Probate-Avoidance Suite (Married Couple)",
        scopeHint: "Comprehensive joint/separate family & business-owner wealth transfer plan",
      },
      {
        id: "probate_streamlined",
        label: "Streamlined Texas Title Clearing (Affidavit of Heirship or Small Estate Affidavit <= $75k)",
        scopeHint: "Non-administration estate transfer for qualifying Texas estates",
      },
      {
        id: "probate_muniment_or_indep",
        label: "Uncontested Texas Probate (Muniment of Title or Independent Administration)",
        scopeHint: "Court application, hearing preparation, oath & Letters Testamentary",
      },
    ],
  },
  {
    trackId: "asset_ip_disputes",
    trackLabel: "Asset Protection, Digital/IP, Employment & Disputes",
    scenarios: [
      {
        id: "ap_holding_subsidiary",
        label: "Holding Company + Operating Subsidiary Liability Shield Structure",
        scopeHint: "2 LLCs + intercompany IP/equipment lease + operating agreements",
      },
      {
        id: "ip_web_terms_dpa",
        label: "Website / SaaS Terms, Texas TDPSA Privacy Policy & Data Processing Addendum",
        scopeHint: "Custom attorney-drafted digital & data privacy compliance suite",
      },
      {
        id: "ip_uspto_trademark",
        label: "Federal (USPTO) Trademark Clearance Search & TEAS Filing",
        scopeHint: "Knockout search memo + federal trademark application filing",
      },
      {
        id: "emp_handbook_or_severance",
        label: "Texas Employee Handbook or Executive Severance & Release Agreement",
        scopeHint: "Compliant Texas workplace policies or OWBPA/ADEA severance release",
      },
      {
        id: "dispute_demand_ch38",
        label: "Formal Attorney Demand Letter, Cease & Desist, or Ch. 53 Lien Notice",
        scopeHint: "Issued on Egosa Legal PLLC letterhead preserving statutory fee rights",
      },
      {
        id: "dispute_buyout_settlement",
        label: "Business Partner Buyout / Redemption or Mutual Settlement & Release",
        scopeHint: "Resolves co-founder or commercial disputes cleanly without litigation",
      },
    ],
  },
  {
    trackId: "outside_general_counsel",
    trackLabel: "Monthly Outside General Counsel (Ongoing Retainer)",
    scenarios: [
      {
        id: "ogc_essential",
        label: "Essential Fractional Counsel (1–2 contracts or advisory matters/month • Up to 3 hrs/mo)",
        scopeHint: "Ongoing legal sounding board, routine agreements & compliance",
      },
      {
        id: "ogc_business_plus",
        label: "Business Plus General Counsel (Active vendor/client deals • Up to 6 hrs/mo)",
        scopeHint: "Regular commercial redlines, employment questions & governance",
      },
      {
        id: "ogc_corporate",
        label: "Corporate Counsel Plan (Scaling multi-team operations • Up to 10 hrs/mo)",
        scopeHint: "Priority turnaround across commercial deals, leases, HR & IP",
      },
      {
        id: "ogc_enterprise",
        label: "Enterprise General Counsel Function (High-volume deal desk • Up to 15 hrs/mo)",
        scopeHint: "Executive legal department function & M&A/multi-entity readiness",
      },
    ],
  },
];

/**
 * PRIVATE SERVER-SIDE FEE SCHEDULE RULES (Never shipped to browser bundles).
 */
const SERVER_RATE_RULES: Record<string, InternalServerRateRule> = {
  self_serve_attorney_signoff: {
    scenarioId: "self_serve_attorney_signoff",
    trackId: "attorney_review_upgrade",
    serviceTitle: "Licensed Attorney Review & Written Sign-Off Memo",
    billingBasis: "Flat Fee",
    baseFee: 195,
    deliverables: "Attorney-Redlined .docx + Written Compliance & Risk Memo",
    turnaroundAndRevisions: "1–2 business days • Direct counsel review pass",
    statutoryPassThroughNote: "No government filing fees unless state/county recording is requested.",
    scopeSummary:
      "Line-by-line review of your generated self-serve instrument by an Egosa Legal PLLC attorney, customizing risk clauses for your exact transaction and providing written execution guidance.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  upgrade_standard_firm_draft: {
    scenarioId: "upgrade_standard_firm_draft",
    trackId: "attorney_review_upgrade",
    serviceTitle: "Full Attorney-Drafted Standard Instrument (Upgrade)",
    billingBasis: "Flat Fee",
    baseFee: 600,
    deliverables: "Counsel-Drafted .docx + Execution .pdf + Consultation Call",
    turnaroundAndRevisions: "1 revision round • 2–3 business days",
    statutoryPassThroughNote: "Excludes $300 TX SOS filing fee if forming a new entity.",
    scopeSummary:
      "Transitions your matter to full attorney-supervised drafting for a standard commercial or single-member governance document, crediting 100% of any qualifying 14-day self-serve order.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  upgrade_tailored_firm_draft: {
    scenarioId: "upgrade_tailored_firm_draft",
    trackId: "attorney_review_upgrade",
    serviceTitle: "Tailored Attorney-Drafted Agreement / Lease / Will (Upgrade)",
    billingBasis: "Flat Fee",
    baseFee: 1450,
    deliverables: "Bespoke .docx + Execution .pdf + Strategy Call",
    turnaroundAndRevisions: "Up to 2 revision rounds • 4–5 business days",
    statutoryPassThroughNote: "County recording or state filing fees billed separately at cost if applicable.",
    scopeSummary:
      "Full attorney-led custom drafting for multi-party governance, commercial MSAs, leases, or estate instruments—crediting 100% of your qualifying 14-day self-serve fee.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  upgrade_complex_suite: {
    scenarioId: "upgrade_complex_suite",
    trackId: "attorney_review_upgrade",
    serviceTitle: "Bespoke Living Trust / Series LLC / Founder Governance Suite (Upgrade)",
    billingBasis: "Package Flat Fee",
    baseFee: 2450,
    deliverables: "Complete Multi-Document Legal Suite (.docx + .pdf) + Counsel Sessions",
    turnaroundAndRevisions: "Up to 2 revision rounds • 7–10 business days",
    statutoryPassThroughNote: "Excludes county deed recording or $300 TX SOS statutory filing fees.",
    scopeSummary:
      "Comprehensive firm representation preparing a multi-instrument Living Trust, Series LLC, or multi-founder governance suite, crediting 100% of your qualifying 14-day self-serve payment.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  form_pkg_a_basic_llc: {
    scenarioId: "form_pkg_a_basic_llc",
    trackId: "business_formation",
    serviceTitle: "Package A — Basic Texas LLC Formation & Governance",
    billingBasis: "Package Flat Fee",
    baseFee: 1050,
    deliverables: "Certificate of Formation Prep + Single-Member OA + EIN Setup + Checklist",
    turnaroundAndRevisions: "3–4 business days • Includes strategy consult",
    statutoryPassThroughNote: "Plus $300 mandatory Texas Secretary of State statutory filing fee.",
    scopeSummary:
      "Attorney-supervised Texas LLC formation, name availability check, IRS EIN preparation, Single-Member Company Agreement, and post-formation compliance roadmap.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  form_pkg_b_complete_llc: {
    scenarioId: "form_pkg_b_complete_llc",
    trackId: "business_formation",
    serviceTitle: "Package B — Complete Multi-Member LLC Formation & Buy-Sell Suite",
    billingBasis: "Package Flat Fee",
    baseFee: 1950,
    deliverables: "TX SOS Filing Prep + Custom Multi-Member OA + Banking Resolutions + EIN",
    turnaroundAndRevisions: "Up to 2 revision rounds • 5 business days",
    statutoryPassThroughNote: "Plus $300 mandatory Texas Secretary of State statutory filing fee.",
    scopeSummary:
      "Complete multi-owner LLC structuring covering capital contributions, voting thresholds, deadlock resolution, buyout valuation rules, and banking authority.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  form_series_llc: {
    scenarioId: "form_series_llc",
    trackId: "business_formation",
    serviceTitle: "Texas Series LLC Formation & Master Company Agreement",
    billingBasis: "Flat Fee",
    baseFee: 1650,
    deliverables: "Subchapter M Certificate of Formation + Master Series OA + Cell Schedule",
    turnaroundAndRevisions: "Up to 2 revision rounds • 5 business days",
    statutoryPassThroughNote: "Plus $300 Texas Secretary of State statutory filing fee (+ ~$25 per DBA cell).",
    scopeSummary:
      "Establishes a Texas Protected Series LLC firewall under TBOC § 101.601+ to segregate investment properties or operating ventures cleanly.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  form_corp_c_or_s: {
    scenarioId: "form_corp_c_or_s",
    trackId: "business_formation",
    serviceTitle: "Corporation Formation (C-Corp / S-Corp) + Bylaws & Board Resolutions",
    billingBasis: "Flat Fee",
    baseFee: 1650,
    deliverables: "Certificate of Formation + Corporate Bylaws + Initial Board Consents",
    turnaroundAndRevisions: "Up to 2 revision rounds • 5 business days",
    statutoryPassThroughNote: "Plus $300 Texas SOS filing fee (or applicable Delaware state fee).",
    scopeSummary:
      "Structures authorized share classes, par value, board/officer governance, indemnification, and initial stock issuance resolutions.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  form_pkg_c_founder_suite: {
    scenarioId: "form_pkg_c_founder_suite",
    trackId: "business_formation",
    serviceTitle: "Package C — Comprehensive Multi-Founder & Equity Governance Suite",
    billingBasis: "Package Flat Fee",
    baseFee: 3250,
    deliverables: "Entity Filing + Founder/Shareholder Agreement + Vesting + IP Assignments",
    turnaroundAndRevisions: "Up to 2 revision rounds • 7–10 business days",
    statutoryPassThroughNote: "Plus state statutory filing fees ($300 in Texas).",
    scopeSummary:
      "End-to-end startup & multi-founder corporate architecture covering equity vesting cliffs, drag/tag-along rights, IP ownership transfers, and initial commercial contract consult.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  form_foreign_or_dba: {
    scenarioId: "form_foreign_or_dba",
    trackId: "business_formation",
    serviceTitle: "Foreign Entity Qualification in Texas",
    billingBasis: "Flat Fee",
    baseFee: 750,
    deliverables: "TX SOS Registration Application + Good Standing Review + .pdf Confirmation",
    turnaroundAndRevisions: "2–4 business days (Standalone DBA / Assumed Name only: $250)",
    statutoryPassThroughNote: "Plus Texas Secretary of State statutory foreign registration fee.",
    scopeSummary:
      "Qualifies an existing out-of-state LLC or Corporation to lawfully transact business and maintain court standing in Texas.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  contract_review_standard: {
    scenarioId: "contract_review_standard",
    trackId: "commercial_contracts",
    serviceTitle: "Attorney Commercial Contract Review & Redlines (Up to 10 Pages)",
    billingBasis: "Flat Fee",
    baseFee: 600,
    deliverables: "Redlined .docx + Plain-English Risk Memo + Execution .pdf",
    turnaroundAndRevisions: "1 comprehensive review pass • 2–3 business days",
    statutoryPassThroughNote: "Live opposing-counsel negotiation calls beyond flat scope bill at $325/hr only if requested.",
    scopeSummary:
      "Identifies hidden indemnity traps, uncapped liabilities, IP transfers, and auto-renewals with ready-to-send redline edits.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  contract_review_complex: {
    scenarioId: "contract_review_complex",
    trackId: "commercial_contracts",
    serviceTitle: "Complex / Long-Form Commercial Agreement Review (11+ Pages)",
    billingBasis: "Flat Fee",
    baseFee: 1500,
    deliverables: "Redlined .docx + Executive Risk Matrix + Strategy Call",
    turnaroundAndRevisions: "1 comprehensive review pass • 4–5 business days",
    statutoryPassThroughNote: "Iterative counterparty redline rounds available at $325/hr upon request.",
    scopeSummary:
      "Deep-dive review of enterprise vendor contracts, SaaS/data schedules, or high-exposure commercial agreements.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  contract_draft_guided: {
    scenarioId: "contract_draft_guided",
    trackId: "commercial_contracts",
    serviceTitle: "Attorney-Drafted Standard Commercial Agreement",
    billingBasis: "Flat Fee",
    baseFee: 650,
    deliverables: "Editable .docx + Final .pdf (NDA, SOW, 1099 Contractor, or Offer Letter)",
    turnaroundAndRevisions: "1 revision round • 3 business days",
    statutoryPassThroughNote: "No statutory filing fees.",
    scopeSummary:
      "Prepared and reviewed by Texas business counsel with clean IP assignment, worker-classification, and confidentiality protections.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  contract_draft_tailored: {
    scenarioId: "contract_draft_tailored",
    trackId: "commercial_contracts",
    serviceTitle: "Tailored Commercial Service, Executive, or Master Services Agreement (MSA)",
    billingBasis: "Flat Fee",
    baseFee: 1850,
    deliverables: "Bespoke .docx + Final .pdf + Attorney Scoping Call",
    turnaroundAndRevisions: "Up to 2 revision rounds • 5 business days",
    statutoryPassThroughNote: "No statutory filing fees.",
    scopeSummary:
      "Custom B2B commercial framework tailored to your revenue model, SLA/warranty boundaries, liability caps, and Texas venue.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  contract_draft_playbook: {
    scenarioId: "contract_draft_playbook",
    trackId: "commercial_contracts",
    serviceTitle: "Enterprise Contract Suite & Negotiation Playbook (Up to 3 Templates)",
    billingBasis: "Flat Fee",
    baseFee: 3250,
    deliverables: "Up to 3 Standardized Templates (.docx + .pdf) + Fallback Playbook",
    turnaroundAndRevisions: "Up to 2 revision rounds • 7–10 business days",
    statutoryPassThroughNote: "No statutory filing fees.",
    scopeSummary:
      "Equips scaling sales or procurement teams with cohesive master/order/NDA templates plus pre-approved clause fallback positions.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  contract_amendment: {
    scenarioId: "contract_amendment",
    trackId: "commercial_contracts",
    serviceTitle: "Commercial Contract Amendment / Addendum Drafting & Review",
    billingBasis: "Flat Fee",
    baseFee: 750,
    deliverables: "Cross-Referenced Amendment (.docx + .pdf)",
    turnaroundAndRevisions: "1 revision round • 2–3 business days",
    statutoryPassThroughNote: "No statutory filing fees.",
    scopeSummary:
      "Modifies pricing, term, scope, or party obligations cleanly without breaking definitions or survival clauses in the underlying contract.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  re_comm_lease_review: {
    scenarioId: "re_comm_lease_review",
    trackId: "real_estate",
    serviceTitle: "Commercial Lease Review & Personal Guaranty Risk Memo",
    billingBasis: "Flat Fee",
    baseFee: 1150,
    deliverables: "Redlined Lease .docx + CAM/NNN & Guaranty Memo",
    turnaroundAndRevisions: "3–4 business days • Includes attorney review call",
    statutoryPassThroughNote: "Live landlord-counsel negotiation rounds available at $325/hr if requested.",
    scopeSummary:
      "Evaluates NNN/CAM expense caps, HVAC/structural repair traps, holdover penalties, default cure windows, and personal guaranty limits.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  re_comm_lease_draft: {
    scenarioId: "re_comm_lease_draft",
    trackId: "real_estate",
    serviceTitle: "Custom Texas Commercial Lease Drafting (Retail / Office / Industrial)",
    billingBasis: "Flat Fee",
    baseFee: 1650,
    deliverables: "Custom Ch. 93 Commercial Lease + Guaranty Schedule (.docx + .pdf)",
    turnaroundAndRevisions: "Up to 2 revision rounds • 5 business days",
    statutoryPassThroughNote: "No government filing fees.",
    scopeSummary:
      "Tailored commercial lease protecting rent stream, operating expense pass-throughs, build-out rules, and statutory Texas remedies.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  re_res_investor_lease: {
    scenarioId: "re_res_investor_lease",
    trackId: "real_estate",
    serviceTitle: "Texas Residential Investor Lease & Addenda Package",
    billingBasis: "Flat Fee",
    baseFee: 550,
    deliverables: "Editable .docx + Final .pdf + Landlord Addenda",
    turnaroundAndRevisions: "1 revision round • 2–3 business days",
    statutoryPassThroughNote: "No government filing fees.",
    scopeSummary:
      "Tex. Prop. Code Ch. 92 compliant landlord-protective residential lease for single-family and multi-family property owners.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  re_deed_or_todd: {
    scenarioId: "re_deed_or_todd",
    trackId: "real_estate",
    serviceTitle: "Texas Real Property Deed Preparation (Warranty, Special Warranty, TODD, or Lady Bird)",
    billingBasis: "Flat Fee",
    baseFee: 550,
    deliverables: "County-Recordable .pdf + .docx + Recording Instructions",
    turnaroundAndRevisions: "2–3 business days",
    statutoryPassThroughNote: "County clerk recording fees (~$30–$50) are separate statutory pass-throughs.",
    scopeSummary:
      "Attorney-prepared Texas deed conveying investment property into an LLC or establishing probate-free Transfer on Death / Lady Bird succession.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  re_closing_psa_review: {
    scenarioId: "re_closing_psa_review",
    trackId: "real_estate",
    serviceTitle: "Real Estate Purchase & Sale Contract + Title Commitment Review",
    billingBasis: "Flat Fee",
    baseFee: 1250,
    deliverables: "Custom Special Provisions Addendum + Title Objection Memo",
    turnaroundAndRevisions: "Aligned with option/inspection deadline",
    statutoryPassThroughNote: "Title company / escrow closing costs remain separate.",
    scopeSummary:
      "Protects earnest money, feasibility contingencies, survey/title exceptions, and closing deliverables for Texas property acquisitions.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  re_seller_financing: {
    scenarioId: "re_seller_financing",
    trackId: "real_estate",
    serviceTitle: "Texas Seller Financing Closing Suite (Note, Deed of Trust & Vendor's Lien Deed)",
    billingBasis: "Flat Fee",
    baseFee: 1450,
    deliverables: "Promissory Note + Deed of Trust + Warranty Deed with Vendor's Lien",
    turnaroundAndRevisions: "Up to 2 revision rounds • 4–5 business days",
    statutoryPassThroughNote: "County recording fees billed at cost.",
    scopeSummary:
      "Complete Texas seller-financing loan and security instrument suite for investor or commercial property sales.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ep_individual_will: {
    scenarioId: "ep_individual_will",
    trackId: "estate_probate",
    serviceTitle: "Individual Texas Last Will & Testament + Self-Proving Affidavit",
    billingBasis: "Flat Fee",
    baseFee: 650,
    deliverables: "Execution-Ready Will + Self-Proving Affidavit + Signing Ceremony Guide",
    turnaroundAndRevisions: "1 revision round • 3–4 business days",
    statutoryPassThroughNote: "Notary execution fees (if external) separate.",
    scopeSummary:
      "Texas Estates Code compliant Will featuring Independent Administration (no bond) and minor child guardianship nominations.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ep_married_will_bundle: {
    scenarioId: "ep_married_will_bundle",
    trackId: "estate_probate",
    serviceTitle: "Married Couple Complete Will & Incapacity Protection Plan",
    billingBasis: "Package Flat Fee",
    baseFee: 1150,
    deliverables: "2 Wills + 2 Financial POAs + 2 Medical POAs + 2 Living Wills + HIPAA",
    turnaroundAndRevisions: "Up to 2 revision rounds • 5 business days",
    statutoryPassThroughNote: "No court or state filing fees.",
    scopeSummary:
      "Complete foundational estate and incapacity plan protecting Texas spouses, minor children, and family assets.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ep_incapacity_poas: {
    scenarioId: "ep_incapacity_poas",
    trackId: "estate_probate",
    serviceTitle: "Texas Statutory Financial POA, Medical POA, Living Will & HIPAA Suite",
    billingBasis: "Flat Fee",
    baseFee: 450,
    deliverables: "4-Document Incapacity Suite (.docx + Execution .pdf)",
    turnaroundAndRevisions: "2–3 business days",
    statutoryPassThroughNote: "No government filing fees.",
    scopeSummary:
      "Empowers trusted family agents to manage financial and medical decisions seamlessly without expensive court guardianship.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ep_trust_individual: {
    scenarioId: "ep_trust_individual",
    trackId: "estate_probate",
    serviceTitle: "Revocable Living Trust Complete Suite — Individual",
    billingBasis: "Package Flat Fee",
    baseFee: 2250,
    deliverables: "Living Trust + Pour-Over Will + POAs + Directives + Homestead Deed",
    turnaroundAndRevisions: "Up to 2 revision rounds • 7–10 business days",
    statutoryPassThroughNote: "County clerk deed recording fee (~$35) passed through at cost.",
    scopeSummary:
      "Transfers real estate and financial accounts privately outside probate while preserving Texas homestead property-tax and creditor exemptions.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ep_trust_couple: {
    scenarioId: "ep_trust_couple",
    trackId: "estate_probate",
    serviceTitle: "Revocable Living Trust Complete Suite — Married Couple",
    billingBasis: "Package Flat Fee",
    baseFee: 2950,
    deliverables: "Joint/Separate Trust + 2 Pour-Over Wills + Full POA/HIPAA Suite + Deed",
    turnaroundAndRevisions: "Up to 2 revision rounds • 7–10 business days",
    statutoryPassThroughNote: "County clerk deed recording fee (~$35) passed through at cost.",
    scopeSummary:
      "Comprehensive multi-asset family and business-owner wealth transfer plan avoiding probate across every stage.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  probate_streamlined: {
    scenarioId: "probate_streamlined",
    trackId: "estate_probate",
    serviceTitle: "Streamlined Texas Estate Transfer (Affidavit of Heirship or Small Estate Affidavit)",
    billingBasis: "Flat Fee",
    baseFee: 1150,
    deliverables: "Statutory Affidavit + Witness/Heirship Schedules + Filing Guidance",
    turnaroundAndRevisions: "4–5 business days",
    statutoryPassThroughNote: "County probate/clerk filing fees (~$50–$380) are separate court pass-throughs.",
    scopeSummary:
      "Clears Texas real property title or transfers qualifying small estates (<= $75,000 non-homestead personalty) without full administration.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  probate_muniment_or_indep: {
    scenarioId: "probate_muniment_or_indep",
    trackId: "estate_probate",
    serviceTitle: "Uncontested Texas Probate (Muniment of Title or Independent Administration)",
    billingBasis: "Flat Fee",
    baseFee: 2950,
    deliverables: "Probate Application + Proof Hearing Prep + Executor Oath & Letters",
    turnaroundAndRevisions: "Uncontested Bexar / Texas probate court administration",
    statutoryPassThroughNote: "County probate court filing, citation, and publication fees (~$380–$550) are separate; contested claims bill hourly.",
    scopeSummary:
      "Guides executors and families smoothly through uncontested Texas probate validation and asset transfer authority.",
    supportsRushSurcharge: false,
    supportsSelfServeCredit: false,
  },
  ap_holding_subsidiary: {
    scenarioId: "ap_holding_subsidiary",
    trackId: "asset_ip_disputes",
    serviceTitle: "Holding Company + Operating Subsidiary Liability Shield Package",
    billingBasis: "Package Flat Fee",
    baseFee: 2450,
    deliverables: "2 Entities + Custom OAs + Intercompany IP/Equipment Lease",
    turnaroundAndRevisions: "Up to 2 revision rounds • 7 business days",
    statutoryPassThroughNote: "Plus statutory state filing fees ($300 per new Texas LLC).",
    scopeSummary:
      "Isolates valuable real estate, intellectual property, and equipment inside a holding company away from day-to-day operating risks.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ip_web_terms_dpa: {
    scenarioId: "ip_web_terms_dpa",
    trackId: "asset_ip_disputes",
    serviceTitle: "Website / SaaS Terms of Service, Texas TDPSA Privacy Policy & DPA",
    billingBasis: "Flat Fee",
    baseFee: 1250,
    deliverables: "Custom Terms + TDPSA Privacy Policy + Data Processing Addendum (.docx/.pdf)",
    turnaroundAndRevisions: "Up to 2 revision rounds • 4–5 business days",
    statutoryPassThroughNote: "No government filing fees.",
    scopeSummary:
      "Attorney-tailored SaaS, e-commerce, AI acceptable-use, and Texas Data Privacy and Security Act compliance suite.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ip_uspto_trademark: {
    scenarioId: "ip_uspto_trademark",
    trackId: "asset_ip_disputes",
    serviceTitle: "Federal (USPTO) Trademark Clearance Search & Application Filing",
    billingBasis: "Flat Fee",
    baseFee: 1250,
    deliverables: "Clearance Search Memo + USPTO TEAS Application Filing",
    turnaroundAndRevisions: "4–5 business days",
    statutoryPassThroughNote: "Plus $350 per class mandatory USPTO government filing fee.",
    scopeSummary:
      "Screens federal/common-law conflicts and prepares/files your federal brand or logo trademark application.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  emp_handbook_or_severance: {
    scenarioId: "emp_handbook_or_severance",
    trackId: "asset_ip_disputes",
    serviceTitle: "Texas Workplace Policy / Employee Handbook or Severance & Release",
    billingBasis: "Flat Fee",
    baseFee: 1150,
    deliverables: "Editable .docx + Execution .pdf + Implementation Notes",
    turnaroundAndRevisions: "Up to 2 revision rounds • 4–5 business days",
    statutoryPassThroughNote: "No government filing fees.",
    scopeSummary:
      "Establishes Texas at-will workplace rules, confidentiality, wage/PTO compliance, or OWBPA-compliant employee separation releases.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: false,
  },
  dispute_demand_ch38: {
    scenarioId: "dispute_demand_ch38",
    trackId: "asset_ip_disputes",
    serviceTitle: "Formal Attorney Demand Letter / Cease & Desist Notice (TX Ch. 38)",
    billingBasis: "Flat Fee",
    baseFee: 750,
    deliverables: "Attorney Letterhead Demand (.pdf) + Certified Delivery Copy",
    turnaroundAndRevisions: "1 revision round • 2–3 business days",
    statutoryPassThroughNote: "Subsequent contested litigation or mediation beyond demand phase is scoped separately.",
    scopeSummary:
      "Reviews underlying contract/evidence and issues a formal demand on Egosa Legal PLLC letterhead preserving Tex. Civ. Prac. & Rem. Code Ch. 38 fee claims.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  dispute_buyout_settlement: {
    scenarioId: "dispute_buyout_settlement",
    trackId: "asset_ip_disputes",
    serviceTitle: "Partner Membership Buyout or Mutual Settlement & Release Agreement",
    billingBasis: "Flat Fee",
    baseFee: 1500,
    deliverables: "Tailored Redemption / Settlement Agreement (.docx + Execution .pdf)",
    turnaroundAndRevisions: "Up to 2 revision rounds • 4–5 business days",
    statutoryPassThroughNote: "Optional opposing-counsel negotiation calls available if needed.",
    scopeSummary:
      "Structures binding payment milestones, mutual claim releases, non-disparagement, and clean equity transfer.",
    supportsRushSurcharge: true,
    supportsSelfServeCredit: true,
  },
  ogc_essential: {
    scenarioId: "ogc_essential",
    trackId: "outside_general_counsel",
    serviceTitle: "Essential Outside General Counsel Plan (Up to 3 Attorney Hours / Month)",
    billingBasis: "Monthly Retainer",
    baseFee: 750,
    deliverables: "Monthly Retainer • Routine Contracts, Calls & Complimentary Self-Serve Studio",
    turnaroundAndRevisions: "Billed monthly • Preferred $275/hr rate if exceeding 3 hrs",
    statutoryPassThroughNote: "Government filing fees passed through at cost.",
    scopeSummary:
      "Predictable ongoing legal counsel for startups and small businesses needing regular contract checks and strategic advice.",
    supportsRushSurcharge: false,
    supportsSelfServeCredit: false,
  },
  ogc_business_plus: {
    scenarioId: "ogc_business_plus",
    trackId: "outside_general_counsel",
    serviceTitle: "Business Plus Outside General Counsel Plan (Up to 6 Attorney Hours / Month)",
    billingBasis: "Monthly Retainer",
    baseFee: 1500,
    deliverables: "Monthly Retainer • Commercial Drafting, Redlines, HR & Governance",
    turnaroundAndRevisions: "Billed monthly • Priority queue • $275/hr preferred overage",
    statutoryPassThroughNote: "Government filing fees passed through at cost.",
    scopeSummary:
      "Designed for growing Texas operating companies signing regular customer/vendor agreements and scaling teams.",
    supportsRushSurcharge: false,
    supportsSelfServeCredit: false,
  },
  ogc_corporate: {
    scenarioId: "ogc_corporate",
    trackId: "outside_general_counsel",
    serviceTitle: "Corporate Counsel OGC Plan (Up to 10 Attorney Hours / Month)",
    billingBasis: "Monthly Retainer",
    baseFee: 2500,
    deliverables: "Monthly Retainer • Dedicated Counsel Across Deals, Leases, IP & Employment",
    turnaroundAndRevisions: "Billed monthly • Priority executive access • $275/hr preferred overage",
    statutoryPassThroughNote: "Government filing fees passed through at cost.",
    scopeSummary:
      "Fractional general counsel support across commercial contracts, employment policies, leases, and board governance.",
    supportsRushSurcharge: false,
    supportsSelfServeCredit: false,
  },
  ogc_enterprise: {
    scenarioId: "ogc_enterprise",
    trackId: "outside_general_counsel",
    serviceTitle: "Enterprise Outside General Counsel Plan (Up to 15 Attorney Hours / Month)",
    billingBasis: "Monthly Retainer",
    baseFee: 4500,
    deliverables: "Monthly Retainer • Full Fractional Legal Department Function",
    turnaroundAndRevisions: "Billed monthly • Dedicated Deal Desk • $275/hr preferred overage",
    statutoryPassThroughNote: "Government filing fees passed through at cost.",
    scopeSummary:
      "High-volume commercial negotiations, multi-entity asset protection, compliance, and M&A readiness.",
    supportsRushSurcharge: false,
    supportsSelfServeCredit: false,
  },
};

export interface EvaluatedEngagementProposal {
  quoteToken: string;
  scenarioId: string;
  trackId: string;
  serviceTitle: string;
  billingBasis: "Flat Fee" | "Package Flat Fee" | "Monthly Retainer";
  baseFee: number;
  rushRequested: boolean;
  rushSurcharge: number;
  selfServeCreditApplied: number;
  creditedOrderId?: string;
  finalAgreedFee: number;
  deliverables: string;
  turnaroundAndRevisions: string;
  statutoryPassThroughNote: string;
  scopeSummary: string;
}

export function signEngagementQuoteToken(payload: {
  scenarioId: string;
  email: string;
  finalAgreedFee: number;
  rushRequested: boolean;
  creditedOrderId?: string;
}): string {
  const secret =
    process.env.JWT_SECRET ||
    process.env.ATTORNEY_PORTAL_PASSWORD ||
    "egosa-engagement-quote-secret";
  const raw = `${payload.scenarioId}|${payload.email.trim().toLowerCase()}|${payload.finalAgreedFee}|${payload.rushRequested ? 1 : 0}|${payload.creditedOrderId || ""}`;
  return crypto.createHmac("sha256", secret).update(raw).digest("hex").slice(0, 32);
}

export function verifyEngagementQuoteToken(
  payload: {
    scenarioId: string;
    email: string;
    finalAgreedFee: number;
    rushRequested: boolean;
    creditedOrderId?: string;
  },
  token: string
): boolean {
  if (!token) return false;
  const expected = Buffer.from(signEngagementQuoteToken(payload), "utf8");
  const actual = Buffer.from(token, "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function evaluateUseCaseProposal(params: {
  scenarioId: string;
  clientEmail: string;
  rushRequested: boolean;
  eligibleSelfServeCreditAmount?: number;
  creditedOrderId?: string;
}): EvaluatedEngagementProposal | null {
  const rule = SERVER_RATE_RULES[params.scenarioId];
  if (!rule) return null;

  const rushActive = Boolean(params.rushRequested && rule.supportsRushSurcharge);
  const rushSurcharge = rushActive ? Math.round(rule.baseFee * 0.3) : 0;

  const maxCreditAllowed = rule.supportsSelfServeCredit
    ? Math.min(params.eligibleSelfServeCreditAmount || 0, Math.floor(rule.baseFee * 0.5))
    : 0;

  const finalAgreedFee = Math.max(0, rule.baseFee + rushSurcharge - maxCreditAllowed);
  const creditedOrderId =
    maxCreditAllowed > 0 ? params.creditedOrderId : undefined;

  const quoteToken = signEngagementQuoteToken({
    scenarioId: rule.scenarioId,
    email: params.clientEmail,
    finalAgreedFee,
    rushRequested: rushActive,
    creditedOrderId,
  });

  return {
    quoteToken,
    scenarioId: rule.scenarioId,
    trackId: rule.trackId,
    serviceTitle: rule.serviceTitle,
    billingBasis: rule.billingBasis,
    baseFee: rule.baseFee,
    rushRequested: rushActive,
    rushSurcharge,
    selfServeCreditApplied: maxCreditAllowed,
    creditedOrderId,
    finalAgreedFee,
    deliverables: rule.deliverables,
    turnaroundAndRevisions: rule.turnaroundAndRevisions,
    statutoryPassThroughNote: rule.statutoryPassThroughNote,
    scopeSummary: rule.scopeSummary,
  };
}

/**
 * Consultation fee schedule evaluated only at final consultation booking confirmation.
 */
export function getConsultationFeeForDuration(durationMinutes: number): {
  fee: number;
  label: string;
  creditPolicy: string;
} {
  if (durationMinutes >= 60) {
    return {
      fee: 250,
      label: "60-Minute Comprehensive Attorney Strategy Consultation",
      creditPolicy:
        "100% of your consultation fee credits toward any flat-fee legal engagement retained within 14 days.",
    };
  }
  return {
    fee: 125,
    label: `${durationMinutes}-Minute Focused Attorney Strategy Consultation`,
    creditPolicy:
      "100% of your consultation fee credits toward any flat-fee legal engagement retained within 14 days.",
  };
}

export function signEngagementSummaryToken(id: string): string {
  const secret =
    process.env.JWT_SECRET ||
    process.env.ATTORNEY_PORTAL_PASSWORD ||
    "egosa-engagement-summary-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`engagement_summary:${id}`)
    .digest("hex")
    .slice(0, 32);
}

export function verifyEngagementSummaryToken(id: string, token: string): boolean {
  if (!id || !token) return false;
  const expected = Buffer.from(signEngagementSummaryToken(id), "utf8");
  const actual = Buffer.from(token, "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}
