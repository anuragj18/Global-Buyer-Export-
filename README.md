# NexTrade — Export Intelligence Dashboard

A full-stack **TypeScript** buyer discovery, enrichment, validation, AI classification, and outreach dashboard built from the training video [*"API EXPORT & MANUAL EXPORT TRICKS TO GET BUYERS IN DIFFERENT COUNTRIES"*](https://youtu.be/_ixy46sPpmY) and modeled after [`azlancodeshere/global-buyer-export-dashboard`](https://github.com/azlancodeshere/global-buyer-export-dashboard).

## Implemented Features (Mapped to the Video)

1. **Overview Dashboard (`Overview.tsx`)** — KPI cards tracking Total Buyers (API vs. Manual split), Valid Emails, Business Buyers (B2B), Contacted Buyers, Duplicates Blocked, Active Sources, Cold Calls Logged, plus interactive charts (Source breakdown, API vs. Manual & B2B split pies, Outreach Conversion Funnel, Top Target Cities) and Recent Activity.
2. **API Buyer Discovery (`Discovery.tsx`)** — Multi-source automated search across 10 platforms (Google Maps, Google Search, LinkedIn, Facebook, Business Directories, Company Websites, ImportYeti, ThomasNet, Trade Shows, US Business Directories), **Country → State → City** geo-narrowing, contact scraping, CSV/Excel upload, and manual entry modal.
3. **Manual Export Tricks Playbook (`ManualTricks.tsx`)** — Interactive LinkedIn People search query builder (`Buyer`, `Assistant Buyer`, `Senior Buyer`, `Purchaser`, `Purchasing Manager`, `Import Manager`, `CEO`), Country → State → City Google Maps & Contact-Us search launchers, ChatGPT discovery prompt copy tool, quick-log form with live duplicate checking, cold-calling backup checklist, and directory portal launcher (ImportYeti, ThomasNet, Trade Shows, Alibaba/IndiaMART, US Yellow Pages/Yelp, Chamber of Commerce).
4. **Buyers / Leads CRM (`Leads.tsx`)** — Searchable, multi-filter buyer database (by Export Method, Country, Source, B2B Classification, Email Health, Outreach status) with bulk actions, slide-over detail modal with secondary phone numbers & cold-call status/notes editing, and BOM-safe Excel CSV export.
5. **Email Validation Module (`Validation.tsx`)** — Email syntax check, disposable-domain blocklist, reserved `.invalid` check, and live DNS MX/A lookup, plus one-click cleanup of invalid contacts.
6. **Gemini AI Classification (`Classification.tsx`)** — Gemini REST classification separating **Business (B2B)** buyers from **Individual** contacts with confidence score & reasoning, plus built-in heuristic scoring fallback when `GEMINI_API_KEY` is unset.
7. **Outreach / Gmail Sender (`Outreach.tsx`)** — Personalized templates (`{{name}}`, `{{company}}`, `{{product}}`, `{{city}}`, `{{country}}`, `{{sender_name}}`) with live buyer preview, Product Presentation PDF upload/attachment, anti-spam duplicate outreach guard, Gmail OAuth2 / SMTP / Demo mode support, and persistent email history.
8. **Reports & Integrations (`Reports.tsx`, `Integrations.tsx`)** — City/country/email-health/funnel charts, complete audit log, Excel CSV export, and live integration health & `.env` setup guide.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Recharts, Lucide Icons
- **Backend:** Node.js, Express, TypeScript (`tsx`), Multer, Nodemailer, Googleapis
- **Storage:** Local JSON persistence (`server/data/leads.json`, `emails.json`, `activity.json`, `presentation.json`)

## Quick Start

```bash
# 1. Install root + client dependencies
npm run setup

# 2. Optional: configure .env from .env.example for live Gemini, Serper, or Gmail/SMTP
#    (All modules work out of the box with built-in fallbacks/demo modes)

# 3. Start backend (port 5001) and frontend (port 3000)
npm run dev
```

- **Dashboard UI:** `http://localhost:3000`
- **Backend API:** `http://localhost:5001`

## Verification Scripts

```bash
npm run typecheck   # Type-checks both server and client TypeScript
npm test            # Runs end-to-end API integration test suite
npm run build       # Builds production frontend bundle in client/dist
```

See [`VIDEO_SUMMARY.md`](./VIDEO_SUMMARY.md) for the complete structured summary of the source video.
