# Egosa Legal PLLC — Website & Virtual Legal Intake Assistant

A modern Next.js website and AI intake platform for **EGOSA Legal PLLC | Business & Personal Law** (`egosalegal.com`) featuring:
- **Redesigned Boutique Law Firm Website (`/`)**: Editorial serif typography, bespoke law-only photography, Corporate/Commercial & Personal/Real Estate showcases, Privacy Policy (`/privacy`), and Legal Disclaimer (`/disclaimer`).
- **Floating "Egosa Legal Virtual Assistant" Widget + Website Embed (`/embed` & `/widget.js`)**: Educates visitors on general legal concepts in plain English, enforces non-attorney disclaimers, asks **one intake question at a time**, automatically escalates urgent disputes/deadlines/lawsuits, and integrates consultation scheduling.
- **Native SQLite Database (`data/egosa_legal.db`) & Attorney Portal (`/admin`)**: Relational SQLite database (`leads`, `messages`, `settings` tables in WAL mode using Node's native `node:sqlite`) with priority filtering, escalation badges, transcript review, attorney notes, and 1-click `.sqlite` backup snapshots.

## Quick Start

```bash
npm run dev
```

- Website & Virtual Assistant: `http://localhost:3000`
- Attorney Lead & Escalation Portal: `http://localhost:3000/admin`
- Standalone Embed Widget: `http://localhost:3000/embed`

## Free / Open-Source AI Configuration (Optional)

Works out of the box with zero API keys via the built-in Egosa Guided Intake & Escalation Engine. To connect a free cloud LLM, add any one key to `.env` (see `.env.example`):
- **Groq Cloud — Open-Source OpenAI GPT-OSS 120B (open-weight) (`GROQ_API_KEY`)**
- **Google Gemini Free Tier (`GEMINI_API_KEY`)**
- **OpenRouter Free Open-Source Models (`OPENROUTER_API_KEY`)** or **Ollama (`OLLAMA_BASE_URL`)**
