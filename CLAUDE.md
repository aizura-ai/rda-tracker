# RDA Client Tracker

## Project Overview
- **Goal**: Client tracking CRM for RDA (tax consultancy, Dubai)
- **Timeline**: Ship MVP in 1 week
- **Users**: 2 (Mohammad Zayyad, Youssef Madbouly)

## Tech Stack
- **Framework**: Next.js 14+ (App Router)
- **Database**: Supabase PostgreSQL
- **Auth**: Supabase Auth (email/password)
- **UI**: Tailwind CSS + shadcn/ui
- **Hosting**: Vercel (free tier)

## Key Constraints
- NO automated email alerts (dashboard checking only)
- NO file uploads
- NO complex roles (2 users, both full access)
- NO localStorage/sessionStorage
- Data loaded via script, not UI upload

## File Structure
```
src/
├── app/
│   ├── (auth)/
│   │   └── login/page.tsx        # Login form
│   ├── (dashboard)/
│   │   ├── layout.tsx            # Sidebar + header
│   │   ├── page.tsx              # Dashboard home
│   │   ├── clients/
│   │   │   ├── page.tsx          # Client list
│   │   │   ├── [id]/page.tsx     # Client detail/edit
│   │   │   └── new/page.tsx      # Add client
│   │   └── expiring/page.tsx     # Expiring licenses view
│   └── layout.tsx                # Root layout
├── components/
│   ├── ui/                       # shadcn components
│   ├── client-table.tsx
│   ├── client-form.tsx
│   ├── dashboard-stats.tsx
│   ├── expiry-badge.tsx
│   ├── sidebar.tsx
│   └── header.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── middleware.ts         # Auth middleware helper
│   ├── types.ts
│   └── utils.ts
└── middleware.ts                 # Route protection
```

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
created_at timestamptz
updated_at timestamptz
```

## Coding Standards
- TypeScript strict mode
- Server components by default, "use client" only when needed
- All colors via Tailwind classes (no inline hex)
- Use date-fns for date formatting
- Handle loading and error states
- No `any` types

## Supabase Integration (CRITICAL)
- Use `@supabase/ssr` package (NOT auth-helpers)
- TWO separate clients: browser (client.ts) and server (server.ts)
- Middleware REQUIRED for session refresh
- Use `getUser()` NOT `getSession()` for validation
- Call `revalidatePath()` after mutations

## Component Library
shadcn/ui components to use:
- Button, Input, Label, Textarea, Select
- Card, Table, Badge, Dialog
- DropdownMenu (for user menu)
- Toast/Sonner (for notifications)

## Design System
- Primary: Teal/blue tones
- Status badges: Red (critical), Yellow (warning), Green (ok), Gray (neutral)
- Expiry logic: ≤10 days = red, 11-30 = yellow, 31-90 = green, >90 = gray

## Out of Scope (Do NOT Build)
- Email notifications
- Excel import UI
- Document uploads
- Approval workflows
- Complex RBAC
- Dark mode
- Mobile app
