# Vercel + Turso + Hostinger DNS Setup Guide (`egosalegal.com`)

Your repository (`https://github.com/ejirookoro/egosalegal`) is pre-wired for **Vercel + Turso Cloud SQLite** (`TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`)—including automatic table creation (`leads`, `messages`, `appointments`, `settings`) on first request.

---

## Step 1: Import Project on Vercel (1 Minute)
1. Go to **https://vercel.com/new** and sign in with GitHub.
2. Import **`ejirookoro/egosalegal`**.
3. Expand **Environment Variables** and paste the keys from your local `.env`:
   - `domain` = `egosalegal.com`
   - `ADMIN_PASSCODE` = *(your private `/admin` passcode)*
   - `GROQ_API_KEY` = *(your free Groq Llama 3.3 70B key)*
   - `GROQ_MODEL` = `llama-3.3-70b-versatile`
   - *(Optional)* `GEMINI_API_KEY`, `INTAKE_WEBHOOK_URL`
4. Click **Deploy** (your initial deploy succeeds immediately, even before Step 2!).

---

## Step 2: Attach Free Persistent **Turso SQLite** Inside Vercel (1 Click, \$0)
You don't even have to copy-paste database tokens manually—Vercel has a native Turso integration:
1. Open your newly deployed project in the **Vercel Dashboard** → click the **Storage** tab → **Connect Store / Browse Marketplace** → select **Turso**.
2. Choose the **Free (\$0/mo)** plan, name your database `egosa-legal`, and connect it to your `egosalegal` project.
3. Vercel **automatically injects `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`** into your project!
4. Go to **Deployments** → click **Redeploy** on the latest build so the live functions pick up the new Turso database variables.

*(To also connect your local dev machine to the same cloud database later, you can optionally paste `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` into your local `.env`, or leave them blank locally to keep using `data/egosa_legal.db`.)*

---

## Step 3: Point `egosalegal.com` from **Hostinger** to **Vercel** (Keeps Email Working!)
1. In your Vercel project → **Settings → Domains** → add **`egosalegal.com`** and **`www.egosalegal.com`**.
2. Log into **Hostinger hPanel → Domains → `egosalegal.com` → DNS / Nameservers → DNS Records**:
   - **IMPORTANT:** Keep all existing **`MX`** and **`TXT`** (`v=spf1...`, DKIM) records untouched so `contact@egosalegal.com` and `billing@egosalegal.com` keep working without interruption!
   - Edit/add the **`A`** record for `@`:
     - **Type:** `A` | **Name:** `@` | **Points to:** `76.76.21.21` (or the exact IP Vercel displays)
   - Edit/add the **`CNAME`** record for `www`:
     - **Type:** `CNAME` | **Name:** `www` | **Points to:** `cname.vercel-dns.com` (or the exact CNAME Vercel displays)
3. Within 5–15 minutes, Vercel automatically provisions your free HTTPS SSL certificate for `https://egosalegal.com`.
