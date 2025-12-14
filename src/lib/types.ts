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
  trade_license_expiry: string | null;
  client_status: ClientStatus;
  follow_up_method: FollowUpMethod;
  last_contact_date: string | null;
  last_contact_result: string | null;
  next_follow_up_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  created_at: string;
}
