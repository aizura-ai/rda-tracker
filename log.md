# RDA Client Tracker - Project Log

## Status

| Field | Value |
|-------|-------|
| Current focus | Phase 2 features built (feature/phase-2 branch) |
| Last session | 2025-12-15 |
| Next action | Run SQL migration in Supabase, then test features |

---

## Session History

### 2025-12-15 - Phase 2 Features Built

**Branch:** `feature/phase-2`

**Did:**
- Fixed hardcoded Supabase credentials (now uses env vars properly)
- Created `documents` table schema for multi-document tracking
- Created `activity_log` table schema for full audit trail
- Added `assigned_to` columns to clients table
- Built DocumentList component with add/edit/delete modals
- Built ActivityFeed component with timeline view
- Built skeleton loader components for better UX
- Updated client detail page with tabs (Details, Documents, Activity)
- Updated dashboard with documents expiring + recent activity feed
- Created /documents/expiring page for all documents view
- Updated client form with assigned_to field
- Updated client table with Owner column and "My Clients" filter
- Added CSV export functionality
- Added subtle hover animations and transitions

**New Files:**
- `scripts/phase2-migration.sql` - SQL to run in Supabase
- `src/lib/constants.ts` - Document types, status values
- `src/lib/activity.ts` - Activity logging utility
- `src/lib/export.ts` - CSV export utility
- `src/components/document-list.tsx`
- `src/components/activity-feed.tsx`
- `src/components/skeletons.tsx`
- `src/components/ui/tabs.tsx`
- `src/app/(dashboard)/documents/expiring/page.tsx`

**Modified Files:**
- `src/lib/types.ts` - Added Document, ActivityLog types
- `src/lib/supabase/*.ts` - Fixed hardcoded credentials
- `src/app/(dashboard)/clients/[id]/page.tsx` - Tabs + documents + activity
- `src/app/(dashboard)/page.tsx` - Activity feed + document expiries
- `src/components/client-form.tsx` - Activity logging + assigned_to
- `src/components/client-table.tsx` - Owner column + My Clients filter + Export
- `src/components/sidebar.tsx` - Added Documents nav

**Before Deployment:**
1. Run `scripts/phase2-migration.sql` in Supabase SQL Editor
2. Test all features locally
3. Deploy to Vercel (need Node 20+)

**Next:**
- Get feedback from Mohammad/Youssef call
- Adjust features based on feedback
- Consider: email notifications, more document types, approval workflow

---

### 2025-12-15 - MVP Shipped

**Did:**
- Built complete MVP from scratch in one session
- Auth: Supabase email/password login
- Dashboard: Stats overview with expiry alerts
- Clients: Full CRUD (list, add, edit, view)
- Expiring view: Filtered list of licenses expiring soon
- Deployed to Vercel (free tier)
- Fixed Supabase credential issues (hardcoded temporarily for deployment)

**Features Delivered:**
- Login page with Supabase Auth
- Dashboard with client stats (total, by status, expiring alerts)
- Client table with search, filter, sort
- Client detail/edit page
- Add new client form
- Expiring licenses view (≤10 days red, 11-30 yellow, 31-90 green)
- Responsive sidebar navigation

**Tech Decisions:**
- Used @supabase/ssr (not auth-helpers) per Supabase recommendations
- Server components by default, client components only where needed
- shadcn/ui for consistent component library
- Middleware for auth session refresh

**Current State:**
- App is live and functional
- Auth works (users can log in)
- All CRUD operations working
- No client data loaded yet (waiting for data from Mohammad/Youssef)

**Open Issues:**
- Supabase credentials hardcoded (need to fix env vars on Vercel properly)
- Data import script exists but no data to import yet

**Next:**
1. Get client data from Mohammad/Youssef
2. Load data via script
3. User testing and feedback
4. Fix any bugs found

---

## Deployment

**Vercel Project:** rda-tracker
**Database:** Supabase (project: rda-client-tracker)

**Environment Variables (needed):**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Scripts

| File | Purpose |
|------|---------|
| `scripts/` | Data import scripts (for loading client data) |

---

## Decisions Log

2025-12-15: Shipped MVP with hardcoded credentials (temporary fix for deployment)
2025-12-15: Chose Supabase over alternatives for quick setup + free tier
2025-12-15: No email notifications - users check dashboard manually
2025-12-15: 2 users only, no complex RBAC needed

---

## Future Features (Post-MVP)

Documented in `./docs/roadmap.md`:
- Activity timeline per client ✓ (Phase 2)
- Bulk operations
- Export to Excel ✓ (Phase 2)
- More detailed reporting
- Email/WhatsApp notifications (needs client input)
- Document approval workflow (needs client input)
