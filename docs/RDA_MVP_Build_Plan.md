# RDA Client Tracker - MVP Build Plan

**Version:** 1.0
**Date:** December 15, 2025
**Purpose:** Complete specification for autonomous coding agent to build MVP
**Timeline:** Ship within 1 week

---

## Context

### What This Is
A free MVP for RDA (tax consultancy in Dubai) to replace their Excel-based client tracking. This is a "hook" to demonstrate value before discussing a paid engagement for a fuller system.

### What Success Looks Like
- RDA can log in and see their 50 clients
- They can track follow-ups and see expiring trade licenses
- It works better than their Excel (searchable, filterable, accessible anywhere)
- Clean enough to impress, simple enough to ship fast

### What This Is NOT
- No automated email alerts (manual dashboard checking only)
- No document upload/storage
- No approval workflows
- No Excel import feature (data loaded manually via script)
- No complex role-based permissions

---

## Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Framework** | Next.js 14+ (App Router) | Fast to build, good DX, SSR for performance |
| **Database** | Supabase (PostgreSQL) | Free tier, auth built-in, easy to use |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid UI development, professional look |
| **Hosting** | Vercel | Free tier, zero-config deployment |
| **Auth** | Supabase Auth | Simple email/password, no OAuth needed |

### Project Setup Commands

```bash
# Create Next.js project
npx create-next-app@latest rda-tracker --typescript --tailwind --eslint --app --src-dir

# Install dependencies
npm install @supabase/supabase-js @supabase/ssr
npm install date-fns  # For date handling
npx shadcn@latest init  # Follow prompts, use default style

# Add shadcn components (as needed)
npx shadcn@latest add button input label card table badge dialog select textarea dropdown-menu toast sonner
```

### Stack Validation (Dec 2025)

This stack is confirmed as the current best practice:
- **Next.js App Router** is the standard (Pages Router is deprecated)
- **Supabase** remains the go-to for small teams needing PostgreSQL + Auth
- **shadcn/ui** is still dominant for Tailwind component libraries
- No better alternatives have emerged for this use case

---

## Database Schema

### Tables

```sql
-- Users table (managed by Supabase Auth, extended with profile)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policy: users can read all profiles (small team)
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  using (auth.role() = 'authenticated');

-- Clients table
create table public.clients (
  id uuid default gen_random_uuid() primary key,
  company_name text not null,
  industry text,
  contact_person_name text,
  contact_number text,
  email text,
  referred_by text,
  trade_license_expiry date,
  client_status text default 'potential' check (client_status in ('existing', 'potential', 'served_2025', 'not_potential')),
  follow_up_method text check (follow_up_method in ('email', 'call', 'whatsapp', 'meeting', null)),
  last_contact_date date,
  last_contact_result text,
  next_follow_up_date date,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.clients enable row level security;

-- Policy: authenticated users can do everything (small team, all have full access)
create policy "Clients are viewable by authenticated users"
  on public.clients for select
  using (auth.role() = 'authenticated');

create policy "Clients are insertable by authenticated users"
  on public.clients for insert
  with check (auth.role() = 'authenticated');

create policy "Clients are updatable by authenticated users"
  on public.clients for update
  using (auth.role() = 'authenticated');

create policy "Clients are deletable by authenticated users"
  on public.clients for delete
  using (auth.role() = 'authenticated');

-- Function to auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger on_client_updated
  before update on public.clients
  for each row execute procedure public.handle_updated_at();

-- Index for common queries
create index clients_status_idx on public.clients(client_status);
create index clients_next_follow_up_idx on public.clients(next_follow_up_date);
create index clients_trade_license_expiry_idx on public.clients(trade_license_expiry);
```

### Data Types Reference

| Field | Type | Values |
|-------|------|--------|
| `client_status` | enum | `existing`, `potential`, `served_2025`, `not_potential` |
| `follow_up_method` | enum | `email`, `call`, `whatsapp`, `meeting`, `null` |

---

## Supabase + Next.js Integration (CRITICAL)

This section prevents the most common mistakes. Follow these patterns exactly.

### 1. Two Separate Supabase Clients (Required)

**`lib/supabase/client.ts`** - For Client Components (browser):
```typescript
import { createBrowserClient } from "@supabase/ssr";

export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
```

**`lib/supabase/server.ts`** - For Server Components, Actions, Route Handlers:
```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const createClient = async () => {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Handled in middleware
          }
        },
      },
    }
  );
};
```

### 2. Middleware (Required - Do Not Skip)

**`lib/supabase/middleware.ts`**:
```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session - IMPORTANT
  const { data: { user } } = await supabase.auth.getUser();

  // Redirect unauthenticated users to login (except for /login itself)
  if (!user && !request.nextUrl.pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from login
  if (user && request.nextUrl.pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
```

**`middleware.ts`** (project root):
```typescript
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

### 3. Auth Validation Rules

```typescript
// ✅ CORRECT - Always use getUser() to validate sessions
const { data: { user }, error } = await supabase.auth.getUser();

// ❌ WRONG - getSession() doesn't validate with Supabase servers
const { data: { session } } = await supabase.auth.getSession();
```

`getUser()` contacts Supabase servers to validate. `getSession()` only checks local JWT.

### 4. After Mutations, Revalidate

```typescript
// In Server Actions, after updating data:
import { revalidatePath } from "next/cache";

// After creating/updating/deleting a client:
revalidatePath("/clients");
revalidatePath("/"); // Dashboard stats
```

---

## Application Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx          # Login page
│   │   └── layout.tsx            # Auth layout (no sidebar)
│   ├── (dashboard)/
│   │   ├── layout.tsx            # Dashboard layout (with sidebar)
│   │   ├── page.tsx              # Dashboard home (overview)
│   │   ├── clients/
│   │   │   ├── page.tsx          # Client list
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx      # Client detail/edit
│   │   │   └── new/
│   │   │       └── page.tsx      # Add new client
│   │   └── expiring/
│   │       └── page.tsx          # Expiring licenses view
│   └── layout.tsx                # Root layout
├── components/
│   ├── ui/                       # shadcn components
│   ├── client-table.tsx          # Client list table
│   ├── client-form.tsx           # Add/edit client form
│   ├── dashboard-stats.tsx       # Overview stats cards
│   ├── expiry-badge.tsx          # Color-coded expiry indicator
│   ├── sidebar.tsx               # Navigation sidebar
│   └── header.tsx                # Top header with user menu
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── middleware.ts         # Auth middleware
│   ├── types.ts                  # TypeScript types
│   └── utils.ts                  # Helper functions
└── middleware.ts                 # Next.js middleware for auth
```

---

## Pages & Features Specification

### 1. Login Page (`/login`)

**Purpose:** Authenticate users

**UI:**
- Centered card with RDA logo/name
- Email + password fields
- Login button
- Error message display

**Behavior:**
- On submit: call Supabase `signInWithPassword`
- On success: redirect to `/`
- On error: show error message

**No signup page** - users are created manually in Supabase dashboard

---

### 2. Dashboard Home (`/`)

**Purpose:** Overview of what needs attention

**UI Components:**

```
┌─────────────────────────────────────────────────────────┐
│  [Sidebar]  │  Dashboard                                │
│             │                                           │
│  Dashboard  │  ┌─────────┐ ┌─────────┐ ┌─────────┐     │
│  Clients    │  │ Total   │ │ Follow  │ │ Expiring│     │
│  Expiring   │  │ Clients │ │ Up Due  │ │ Soon    │     │
│             │  │   50    │ │    5    │ │    3    │     │
│             │  └─────────┘ └─────────┘ └─────────┘     │
│             │                                           │
│             │  Needs Follow-Up Today          [View All]│
│             │  ┌─────────────────────────────────────┐ │
│             │  │ Company A  │ Call │ Last: Dec 10   │ │
│             │  │ Company B  │ Email│ Last: Dec 8    │ │
│             │  └─────────────────────────────────────┘ │
│             │                                           │
│             │  Expiring in 30 Days            [View All]│
│             │  ┌─────────────────────────────────────┐ │
│             │  │ Company C  │ Dec 20 │ 5 days  │ 🔴  │ │
│             │  │ Company D  │ Jan 5  │ 21 days │ 🟡  │ │
│             │  └─────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

**Stats Cards:**
- Total Clients: count of all clients
- Follow-Up Due: count where `next_follow_up_date <= today`
- Expiring Soon: count where `trade_license_expiry` within 30 days

**Lists:**
- "Needs Follow-Up Today": top 5 clients where `next_follow_up_date <= today`, sorted by date
- "Expiring in 30 Days": top 5 clients where `trade_license_expiry` within 30 days, sorted by expiry

**Click behavior:** Clicking a row goes to client detail page

---

### 3. Client List (`/clients`)

**Purpose:** View, search, filter all clients

**UI Components:**

```
┌─────────────────────────────────────────────────────────┐
│  Clients                              [+ Add Client]    │
│                                                         │
│  [Search...          ]  [Status ▼]  [Industry ▼]       │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐
│  │ Company      │ Contact    │ Status   │ Expiry │ F/U │
│  ├─────────────────────────────────────────────────────┤
│  │ Company A    │ John Smith │ Existing │ 🔴 Dec 20│ Dec 16│
│  │ Company B    │ Jane Doe   │ Potential│ 🟢 Mar 15│ -    │
│  │ Company C    │ Bob Wilson │ Existing │ 🟡 Jan 5 │ Dec 18│
│  └─────────────────────────────────────────────────────┘
│                                                         │
│  Showing 1-10 of 50                    [< 1 2 3 4 5 >] │
└─────────────────────────────────────────────────────────┘
```

**Table Columns:**
| Column | Source | Notes |
|--------|--------|-------|
| Company | `company_name` | Link to detail page |
| Contact | `contact_person_name` | |
| Status | `client_status` | Badge with color |
| License Expiry | `trade_license_expiry` | With expiry badge (red/yellow/green) |
| Next Follow-Up | `next_follow_up_date` | "-" if null |

**Filters:**
- Search: filters by `company_name` or `contact_person_name` (client-side for MVP, 50 records is fine)
- Status dropdown: All, Existing, Potential, Served 2025, Not Potential
- Industry dropdown: All, + unique industries from data

**Sorting:** Click column headers to sort (default: company name A-Z)

**Pagination:** 10 per page (optional for 50 records, but good practice)

---

### 4. Client Detail (`/clients/[id]`)

**Purpose:** View and edit single client

**UI Components:**

```
┌─────────────────────────────────────────────────────────┐
│  [← Back]  Company Name Here              [Edit] [Delete]│
│                                                         │
│  ┌─────────────────────┐  ┌─────────────────────┐      │
│  │ Contact Info        │  │ Status              │      │
│  │ John Smith          │  │ 🟢 Existing Client  │      │
│  │ +971 50 123 4567    │  │                     │      │
│  │ john@company.com    │  │ Industry: Healthcare│      │
│  │                     │  │ Referred by: Ahmed  │      │
│  └─────────────────────┘  └─────────────────────┘      │
│                                                         │
│  ┌─────────────────────┐  ┌─────────────────────┐      │
│  │ Trade License       │  │ Follow-Up           │      │
│  │ Expires: Dec 20, 25 │  │ Next: Dec 16, 2025  │      │
│  │ 🔴 5 days remaining │  │ Method: Call        │      │
│  │                     │  │                     │      │
│  └─────────────────────┘  └─────────────────────┘      │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐
│  │ Last Contact                                        │
│  │ Date: Dec 10, 2025                                  │
│  │ Result: Proposal sent, awaiting feedback            │
│  └─────────────────────────────────────────────────────┘
│                                                         │
│  ┌─────────────────────────────────────────────────────┐
│  │ Notes                                               │
│  │ Client interested in VAT registration. Follow up   │
│  │ after holiday period.                               │
│  └─────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────┘
```

**Edit Mode:**
- Click "Edit" → fields become editable
- Save/Cancel buttons appear
- On save: update Supabase, show success toast

**Delete:**
- Click "Delete" → confirmation dialog
- On confirm: delete from Supabase, redirect to `/clients`

---

### 5. Add Client (`/clients/new`)

**Purpose:** Create new client

**UI:** Same form as edit mode in client detail, but empty

**Fields:**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Company Name | text | Yes | |
| Industry | text | No | Free text or dropdown of existing |
| Contact Person Name | text | No | |
| Contact Number | text | No | |
| Email | email | No | |
| Referred By | text | No | |
| Trade License Expiry | date | No | Date picker |
| Client Status | select | Yes | Default: "potential" |
| Follow-Up Method | select | No | Email, Call, WhatsApp, Meeting |
| Last Contact Date | date | No | |
| Last Contact Result | text | No | |
| Next Follow-Up Date | date | No | |
| Notes | textarea | No | |

**On submit:** Insert to Supabase, redirect to client detail page

---

### 6. Expiring Licenses (`/expiring`)

**Purpose:** Focused view of what's expiring

**UI:**

```
┌─────────────────────────────────────────────────────────┐
│  Expiring Trade Licenses                                │
│                                                         │
│  [All] [Next 7 Days] [Next 30 Days] [Next 90 Days]     │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐
│  │ Company      │ Expiry Date │ Days Left │ Status    │
│  ├─────────────────────────────────────────────────────┤
│  │ Company A    │ Dec 20, 2025│ 5 days    │ 🔴 Critical│
│  │ Company B    │ Jan 5, 2026 │ 21 days   │ 🟡 Warning │
│  │ Company C    │ Feb 15, 2026│ 62 days   │ 🟢 OK     │
│  └─────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────┘
```

**Expiry Badge Logic:**
| Days Until Expiry | Color | Label |
|-------------------|-------|-------|
| ≤ 10 days | Red | Critical |
| 11-30 days | Yellow | Warning |
| 31-90 days | Green | OK |
| > 90 days | Gray | - |
| Expired | Red | Expired |

---

## Component Specifications

### Expiry Badge Component

```typescript
// components/expiry-badge.tsx
interface ExpiryBadgeProps {
  expiryDate: Date | null;
}

// Returns appropriate badge based on days until expiry
// - null date: gray "Not set"
// - expired: red "Expired"
// - ≤10 days: red "X days"
// - 11-30 days: yellow "X days"
// - 31-90 days: green "X days"
// - >90 days: gray "X days"
```

### Client Form Component

```typescript
// components/client-form.tsx
interface ClientFormProps {
  client?: Client;  // undefined for new, populated for edit
  onSubmit: (data: ClientFormData) => Promise<void>;
  onCancel?: () => void;
}

// Handles both create and edit
// Uses react-hook-form for validation
// Date pickers for date fields
// Select components for status/method
```

### Client Table Component

```typescript
// components/client-table.tsx
interface ClientTableProps {
  clients: Client[];
  onRowClick: (id: string) => void;
}

// Sortable columns
// Compact display
// Expiry badges inline
```

---

## Authentication Flow

### Middleware (`middleware.ts`)

```typescript
// Protect all routes except /login
// Check for valid Supabase session
// Redirect to /login if not authenticated
// Redirect to / if authenticated and on /login
```

### Session Management

- Use Supabase SSR helpers for server components
- Use Supabase client for client components
- Store session in cookies (handled by Supabase SSR)

---

## Data Import Script

For initial data load (run once):

```typescript
// scripts/import-clients.ts
// Takes the Excel data and inserts into Supabase
// Run locally with: npx ts-node scripts/import-clients.ts

const clients = [
  {
    company_name: "ENCHANT COSMETICS TRADING EST",
    trade_license_expiry: "2025-12-05",
    industry: "Para Pharmaceutical Products Trading",
    contact_person_name: "MOHAMMAD SALA HASSANI",
    contact_number: "971522257579",
    email: "m.hassani@titanoilmetals.ae",
    referred_by: "Youssef",
    client_status: "existing",
    follow_up_method: "email"
  },
  // ... rest of clients from Excel
];

// Insert via Supabase client
```

---

## Environment Variables

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Deployment Checklist

1. **Supabase Setup**
   - [ ] Create new Supabase project
   - [ ] Run schema SQL in SQL editor
   - [ ] Create 2 users (Mohammad, Youssef) in Auth dashboard
   - [ ] Note down URL and anon key

2. **Data Import**
   - [ ] Get full Excel from RDA (or use template data)
   - [ ] Run import script

3. **Vercel Deployment**
   - [ ] Connect GitHub repo to Vercel
   - [ ] Add environment variables
   - [ ] Deploy

4. **Handoff**
   - [ ] Send URL to RDA
   - [ ] Send login credentials
   - [ ] Quick walkthrough call (optional)

---

## Coding Standards

### General
- TypeScript strict mode
- Prefer server components where possible
- Use `"use client"` only when needed (interactivity)
- Handle loading and error states

### File Naming
- Components: PascalCase (`ClientTable.tsx`) or kebab-case (`client-table.tsx`)
- Utilities: camelCase (`formatDate.ts`)
- Pages: Next.js conventions (`page.tsx`, `layout.tsx`)

### Error Handling
- Show user-friendly error messages
- Log errors to console for debugging
- Use try/catch for async operations

### Data Fetching
- Server components: fetch directly in component
- Client components: use `useEffect` or React Query (optional)
- Always handle loading state

---

## Out of Scope (Do Not Build)

- Automated email notifications
- Excel import UI
- Document upload/storage
- Approval workflows
- Role-based permissions (beyond basic auth)
- Password reset flow (manual via Supabase for MVP)
- Mobile-specific layouts (responsive is fine)
- Dark mode
- Audit logging
- Data export

---

## Common Gotchas (Avoid These)

| Mistake | What Happens | Do This Instead |
|---------|--------------|-----------------|
| Skip middleware | Auth breaks, sessions don't refresh | Always implement middleware first |
| One Supabase client | Cookie handling fails | Separate browser/server clients |
| Use `getSession()` | Security hole - doesn't validate | Use `getUser()` always |
| Forget `revalidatePath()` | UI shows stale data after mutations | Call after every create/update/delete |
| Complex state management | Overengineering | Server components + simple props |
| Custom auth logic | Reinventing the wheel | Trust Supabase Auth |
| Skip error boundaries | Whole app crashes on error | Add error.tsx files |
| Hardcode URLs | Breaks in production | Use environment variables |

---

## Success Criteria

MVP is complete when:
1. ✅ Users can log in with email/password
2. ✅ Dashboard shows overview stats and actionable lists
3. ✅ All clients viewable in searchable/filterable list
4. ✅ Can view, add, edit, delete clients
5. ✅ Trade license expiry visible with color coding
6. ✅ Follow-up dates visible and filterable
7. ✅ Deployed and accessible via URL
8. ✅ RDA's 50 clients loaded in system

---

## Reference Links

- [Supabase + Next.js App Router Setup](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Next.js App Router Docs](https://nextjs.org/docs/app)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)

---

*This document is the complete specification. Build exactly this - no more, no less.*
