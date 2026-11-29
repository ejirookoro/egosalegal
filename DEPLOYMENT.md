# Deployment & Multi-Role Environment Guide (`egosalegal.com`)

## 1. Environment Variables on Vercel

Configure the following encrypted variables in **Vercel → Project Settings → Environment Variables**:

- `domain` = `egosalegal.com`
- **Role-Based Portal Credentials** *(never exposed publicly; additional accounts can also be created inside `/global-admin`)*:
  - `ATTORNEY_PORTAL_EMAIL` / `ATTORNEY_PORTAL_PASSWORD` → Signs into `/admin` (Attorney CRM & Calendar)
  - `FIRM_ADMIN_EMAIL` / `FIRM_ADMIN_PASSWORD` → Signs into `/admin` (Firm Operations & Billing)
  - `GLOBAL_ADMIN_EMAIL` / `GLOBAL_ADMIN_PASSWORD` → Signs into `/global-admin` (Model Tier Slots, User Role Management & Backups)
- `JWT_SECRET` = *(64-char cryptographic secret signing HTTP-only session cookies and document download tokens)*
- `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` = *(Persistent cloud database)*
- `GROQ_API_KEY` / `GROQ_MODEL` and `GEMINI_API_KEY` / `GEMINI_MODEL`
- **Complexity-Tiered Legal Document Model Slots** *(also configurable live inside `/global-admin`)*:
  - `DOCGEN_MODEL_TIER_1` = `deepseek/deepseek-v3.2`
  - `DOCGEN_MODEL_TIER_2` = `z-ai/glm-5.3-flashx-legal`
  - `DOCGEN_MODEL_TIER_3` = `deepseek/deepseek-v4-pro`
  - *(Optional)* `DOCGEN_CUSTOM_API_URL` & `DOCGEN_CUSTOM_API_KEY`

## 2. Custom Domain & Hostinger Email Preservation

Keep all existing `MX`, `SPF`, and `DKIM` records untouched in Hostinger DNS while pointing `@` (`A` → `76.76.21.21`) and `www` (`CNAME` → `cname.vercel-dns.com`) to Vercel.
