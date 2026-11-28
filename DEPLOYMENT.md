# Free Persistent Hosting Guide (`egosalegal.com`)

Your repository (`https://github.com/ejirookoro/egosalegal`) is pre-configured to deploy for **\$0/month** with **permanent SQLite persistence** while keeping your domain and email (`contact@egosalegal.com`, `billing@egosalegal.com`) at **Hostinger**.

---

## Step 1: Create Your Free Cloud SQLite Database (Turso — 60 Seconds, \$0)
1. Sign in free with GitHub at **https://app.turso.tech** (no credit card required; includes **5 GB** persistent SQLite).
2. Click **Create Database** → name it `egosa-legal` → click **Create**.
3. Click **Generate Token** (Read & Write) and copy:
   - `TURSO_DATABASE_URL` (looks like `libsql://egosa-legal-yourname.turso.io`)
   - `TURSO_AUTH_TOKEN`

*(Note: All tables—`leads`, `messages`, `appointments`, `settings`—are created automatically on first request!)*

---

## Step 2: Deploy Free on **Netlify** (or **Vercel**)
1. Sign in with GitHub at **https://app.netlify.com** (or **https://vercel.com**).
2. Click **Add new site → Import an existing project → GitHub → `ejirookoro/egosalegal`**.
3. Before clicking Deploy, add these **Environment Variables**:
   - `domain` = `egosalegal.com`
   - `TURSO_DATABASE_URL` = *(from Step 1)*
   - `TURSO_AUTH_TOKEN` = *(from Step 1)*
   - `ADMIN_PASSCODE` = *(choose your private passcode for `/admin`)*
   - `GROQ_API_KEY` = *(optional free key from https://console.groq.com/keys for Llama 3.3 70B)*
4. Click **Deploy**.

---

## Step 3: Point `egosalegal.com` in **Hostinger** (Keeps Email Working!)
1. In Netlify/Vercel, go to **Domain Management → Add Custom Domain → `egosalegal.com`**.
2. Open **Hostinger hPanel → Domains → `egosalegal.com` → DNS / Nameservers**:
   - **Do NOT delete your `MX` or `TXT` (SPF/DKIM) records**—that keeps `contact@egosalegal.com` and `billing@egosalegal.com` working without interruption!
   - Update only the `@` **`A` record** and `www` **`CNAME` record** to the IP/target shown by Netlify (`75.2.60.5`) or Vercel (`76.76.21.21`).
3. SSL activates automatically within a few minutes.

---

## Alternative: Direct Hostinger Node.js / VPS Deploy
If your Hostinger plan includes **Node.js Web Apps** (Business/Cloud plans) or a **Hostinger VPS**, connect `ejirookoro/egosalegal` directly in Hostinger with **Node 22+**—it will automatically use local persistent `data/egosa_legal.db` even without Turso.
