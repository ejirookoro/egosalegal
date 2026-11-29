# Egosa Legal PLLC — Multi-Portal Legal Website & Self-Serve Document Studio

Modern Next.js legal platform for **EGOSA Legal PLLC | Business & Personal Law** (`egosalegal.com`, San Antonio, Texas):

- **Boutique Law Firm Website (`/`)**: Editorial typography, Texas practice guides, consultation scheduler, Privacy Policy (`/privacy`), and Legal Disclaimer (`/disclaimer`).
- **Self-Serve Texas Legal Document Studio (`/documents`)**: Guided questionnaires and instant generation of editable Word (`.doc`) and print-ready (`.pdf`) legal instruments with automated itemized billing, optional **Attorney Review Sign-Off**, **Unlimited Business Document Pass**, and a **14-Day 100% Upgrade Credit** toward full firm representation.
- **Transparent Fee Schedule (`/pricing`)**: Complete San Antonio & Texas flat-fee schedule, Outside General Counsel monthly retainers, and self-serve catalog.
- **4-Role Portal & Sign-In Architecture (`/portal`)**:
  1. **Client Portal (`/client`)**: Self-registration & sign-in for clients to download their generated `.doc` / `.pdf` documents and view scheduled consultations.
  2. **Attorney Portal (`/admin`)**: Pure legal workspace (Client Inquiries, Conflict Checks, Consultation Calendar, Document Review Queue, Office Hours) with zero technical/AI clutter.
  3. **Firm Admin (`/admin`)**: Practice operations, billing ledger, and office scheduling.
  4. **Global Admin Console (`/global-admin`)**: Technical administration for **Complexity-Tiered Legal Document Model Slots** (Tier 1 / Tier 2 / Tier 3 & custom endpoints), Portal User & Role Management, embed script, and full platform backups.

## Quick Start

```bash
npm run dev
```

- Website: `http://localhost:3000`
- Self-Serve Document Studio: `http://localhost:3000/documents`
- Pricing Schedule: `http://localhost:3000/pricing`
- Unified Portal Sign-In Hub: `http://localhost:3000/portal`
