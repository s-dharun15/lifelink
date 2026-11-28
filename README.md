# LifeLink — Community Assistance, Volunteer & Blood Donor Coordination Platform

> **Connecting People. Empowering Communities.**  
> A production-grade, privacy-first civic coordination web app (PWA) connecting people who need help with verified volunteers, voluntary blood donors, and trusted NGOs across India.

---

## ✨ Core Features Built

- **Multilingual Experience (`English` + `தமிழ்`)**: Instant runtime language switching across landing pages, categories, and community workflows.
- **25-Table PostgreSQL Architecture + Strict RLS**: Full Supabase schema covering multi-role profiles (`user`, `volunteer`, `donor`, `org_admin`, `admin`), 8-stage assistance request lifecycles, volunteer applications, activity logs, achievement badge triggers, and append-only admin audit trails.
- **Transparent Weighted Matching Engine**: Deterministic scoring algorithm (`S = 0.35K + 0.30L + 0.25A + 0.10C`) ranking requests by skills, district service radius, real-time availability, and category preference—verified by automated unit tests (`npm test`).
- **Blood Donor Connect (Privacy-First)**: Filter voluntary donors across all 8 blood groups (`A+`, `A-`, `B+`, `B-`, `O+`, `O-`, `AB+`, `AB-`) and districts with **zero public phone exposure** and clear licensed blood-bank safety notices.
- **Interactive Leaflet + OpenStreetMap Discovery (`/help`)**: Geospatial assistance and verified NGO explorer rendering privacy-preserving service-area zones instead of exact home addresses.
- **Request-Scoped Realtime Messaging (`/messages`)**: Supabase Realtime coordination channels unlocked strictly after a volunteer offer is accepted.
- **Trust & Safety Admin Console (`/admin`)**: Enterprise moderation queue for NGO verification, request review, Recharts ecosystem analytics, and immutable `audit_logs`.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts, Leaflet / React-Leaflet
- **Backend & Database**: Supabase (PostgreSQL, Auth, Row Level Security, Realtime Channels, SQL Triggers)
- **Validation & Testing**: Zod v4, React Hook Form, Node Test Runner + `tsx`

---

## 🚀 Local Setup

1. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and add your Supabase URL and Anon Key.
3. **Run database migrations & seed**:
   Execute `supabase/migrations/001_initial_schema.sql`, `supabase/migrations/002_rls_and_triggers.sql`, and `supabase/seed.sql` in your Supabase SQL Editor.
4. **Start the development server & run unit tests**:
   ```bash
   npm run dev
   npm test
   ```
