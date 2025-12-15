import type {
  DocumentType,
  DocumentStatus,
  ActivityAction,
  EntityType,
} from "./constants";

export type ClientStatus = "existing" | "potential" | "served_2025" | "not_potential";
export type FollowUpMethod = "email" | "call" | "whatsapp" | "meeting" | null;

export interface Client {
  id: string;
  company_name: string;
  industry: string | null;
  contact_person_name: string | null;
  contact_number: string | null;
  email: string | null;
  referred_by: string | null;
  trade_license_expiry: string | null; // Will be deprecated after migration
  client_status: ClientStatus;
  follow_up_method: FollowUpMethod;
  last_contact_date: string | null;
  last_contact_result: string | null;
  next_follow_up_date: string | null;
  notes: string | null;
  assigned_to: string | null;
  assigned_to_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  created_at: string;
}

// Document type for multi-document tracking
export interface Document {
  id: string;
  client_id: string;
  document_type: DocumentType;
  document_name: string | null;
  expiry_date: string | null;
  status: DocumentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Activity log for full audit trail
export interface ActivityLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: ActivityAction;
  entity_type: EntityType;
  entity_id: string | null;
  entity_name: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  changed_fields: string[] | null;
  created_at: string;
}

// Client with documents for joined queries
export interface ClientWithDocuments extends Client {
  documents: Document[];
}
