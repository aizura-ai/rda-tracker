-- RDA Tracker Phase 2 Migration
-- Run this in Supabase SQL Editor

-- ============================================
-- 1. CREATE DOCUMENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL,
  document_name TEXT,
  expiry_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'received', 'valid', 'expired', 'missing')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for documents
CREATE INDEX IF NOT EXISTS documents_client_id_idx ON public.documents(client_id);
CREATE INDEX IF NOT EXISTS documents_expiry_date_idx ON public.documents(expiry_date);
CREATE INDEX IF NOT EXISTS documents_status_idx ON public.documents(status);
CREATE INDEX IF NOT EXISTS documents_type_idx ON public.documents(document_type);

-- Enable RLS on documents
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- RLS policies for documents (authenticated users can do everything)
CREATE POLICY "Documents are viewable by authenticated users"
  ON public.documents FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Documents are insertable by authenticated users"
  ON public.documents FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Documents are updatable by authenticated users"
  ON public.documents FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Documents are deletable by authenticated users"
  ON public.documents FOR DELETE
  USING (auth.role() = 'authenticated');

-- Auto-update updated_at trigger for documents
CREATE TRIGGER on_document_updated
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();


-- ============================================
-- 2. CREATE ACTIVITY_LOG TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  user_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  entity_name TEXT,
  old_values JSONB,
  new_values JSONB,
  changed_fields TEXT[],
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for activity_log
CREATE INDEX IF NOT EXISTS activity_log_created_at_idx ON public.activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_entity_idx ON public.activity_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS activity_log_user_idx ON public.activity_log(user_id);

-- Enable RLS on activity_log
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- RLS policies for activity_log (authenticated users can view and insert)
CREATE POLICY "Activity log is viewable by authenticated users"
  ON public.activity_log FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Activity log is insertable by authenticated users"
  ON public.activity_log FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');


-- ============================================
-- 3. ADD ASSIGNED_TO COLUMNS TO CLIENTS
-- ============================================

ALTER TABLE public.clients
ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES auth.users(id);

ALTER TABLE public.clients
ADD COLUMN IF NOT EXISTS assigned_to_name TEXT;

-- Index for assigned_to
CREATE INDEX IF NOT EXISTS clients_assigned_to_idx ON public.clients(assigned_to);


-- ============================================
-- 4. MIGRATE TRADE_LICENSE_EXPIRY TO DOCUMENTS
-- ============================================

-- Insert trade_license documents for all clients that have trade_license_expiry set
INSERT INTO public.documents (client_id, document_type, document_name, expiry_date, status)
SELECT
  id as client_id,
  'trade_license' as document_type,
  'Trade License' as document_name,
  trade_license_expiry as expiry_date,
  CASE
    WHEN trade_license_expiry < CURRENT_DATE THEN 'expired'
    WHEN trade_license_expiry IS NOT NULL THEN 'valid'
    ELSE 'pending'
  END as status
FROM public.clients
WHERE trade_license_expiry IS NOT NULL
ON CONFLICT DO NOTHING;

-- Note: We keep trade_license_expiry column for backward compatibility
-- It can be removed later after UI fully migrates to documents table


-- ============================================
-- 5. VERIFY MIGRATION
-- ============================================

-- Check documents were created
SELECT
  'Documents created' as check_type,
  COUNT(*) as count
FROM public.documents
WHERE document_type = 'trade_license';

-- Check activity_log table exists
SELECT
  'Activity log table' as check_type,
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'activity_log') as exists;

-- Check assigned_to column exists
SELECT
  'Assigned_to column' as check_type,
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'assigned_to') as exists;
