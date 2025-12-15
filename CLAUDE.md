# RDA Client Tracker

**Aizura Client Project** | Part of ATLAS system

---

## Context Loading

On session start, read:
1. `~/CLAUDE.md` - Master ATLAS instructions
2. `./log.md` - Project state (where we left off)

Reference as needed:
- `~/projects/aizura/research/design/` - UI patterns, code snippets
- `~/projects/aizura/research/backend/` - Database, API patterns

---

## Project Overview

| Field | Value |
|-------|-------|
| **Client** | RDA (tax consultancy, Business Bay, Dubai) |
| **Users** | Mohammad Zayyad, Youssef Madbouly |
| **Deliverable** | Client Tracker CRM (replaces Excel) |
| **Status** | MVP shipped, Phase 2 in progress |
| **Revenue** | Free MVP (hook), paid features via roadmap |
| **Deployed** | Vercel (free tier) |
| **Database** | Supabase PostgreSQL |

---

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Database**: Supabase PostgreSQL
- **Auth**: Supabase Auth (email/password)
- **UI**: Tailwind CSS + shadcn/ui
- **Hosting**: Vercel (free tier)

---

## Key Constraints

- NO automated email alerts (dashboard checking only)
- NO file uploads
- NO complex roles (2 users, both full access)
- NO localStorage/sessionStorage
- Data loaded via script, not UI upload

---

## Project Structure

```
./
├── CLAUDE.md           # This file
├── log.md              # Session history
├── docs/               # Project documents
│   ├── meeting-notes.md
│   ├── mvp-plan.md
│   ├── roadmap.md
│   └── demo-script.md
├── scripts/            # DB migrations, data scripts
└── src/                # Next.js app code
```

---

## Database Schema

```sql
-- clients table
id uuid PRIMARY KEY
company_name text NOT NULL
industry text
contact_person_name text
contact_number text
email text
referred_by text
trade_license_expiry date
client_status text ('existing', 'potential', 'served_2025', 'not_potential')
follow_up_method text ('email', 'call', 'whatsapp', 'meeting')
last_contact_date date
last_contact_result text
next_follow_up_date date
notes text
assigned_to uuid
assigned_to_name text
created_at timestamptz
updated_at timestamptz

-- documents table (Phase 2)
id uuid PRIMARY KEY
client_id uuid REFERENCES clients
document_type text
document_name text
expiry_date date
status text
notes text
created_at timestamptz
updated_at timestamptz

-- activity_log table (Phase 2)
id uuid PRIMARY KEY
user_id uuid
user_email text
action text
entity_type text
entity_id uuid
entity_name text
old_values jsonb
new_values jsonb
changed_fields text[]
created_at timestamptz
```

---

## Coding Standards

- TypeScript strict mode
- Server components by default, "use client" only when needed
- All colors via Tailwind classes (no inline hex)
- Use date-fns for date formatting
- Handle loading and error states
- No `any` types

---

## Supabase Integration

- Use `@supabase/ssr` package (NOT auth-helpers)
- TWO separate clients: browser (client.ts) and server (server.ts)
- Middleware REQUIRED for session refresh
- Use `getUser()` NOT `getSession()` for validation
- Call `revalidatePath()` after mutations

---

## Design System

- Primary: Teal/blue tones
- Status badges: Red (critical), Yellow (warning), Green (ok), Gray (neutral)
- Expiry logic: ≤10 days = red, 11-30 = yellow, 31-90 = green, >90 = gray
- Hover transitions: 200ms, subtle scale on interactive elements

---

## Branches

| Branch | Purpose |
|--------|---------|
| `main` | MVP - stable, deployed |
| `feature/phase-2` | Phase 2 features (documents, activity log, assignment) |

---

## Session Flow

### Start
```
## Session Start

**Project:** RDA Tracker
**Branch:** [current branch]
**Last session:** [from log.md]
**Where we left off:** [from log.md]

**Ready to:** [clear starting point]
```

### Work
- Reference `~/projects/aizura/research/` for patterns as needed
- Track files in every message

### End
Run `/wrap` → update `./log.md` only

---

## File Tracking (REQUIRED)

Every message ends with:
```
---
**Files:** [none] | Added: [list] | Modified: [list]
```
