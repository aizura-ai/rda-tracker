// Document types based on RDA meeting requirements (8+ documents per client)
export const DOCUMENT_TYPES = [
  "trade_license",
  "vat_certificate",
  "emirates_id",
  "visa",
  "establishment_card",
  "immigration_card",
  "labor_card",
  "other",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  trade_license: "Trade License",
  vat_certificate: "VAT Certificate",
  emirates_id: "Emirates ID",
  visa: "Visa",
  establishment_card: "Establishment Card",
  immigration_card: "Immigration Card",
  labor_card: "Labor Card",
  other: "Other",
};

// Document status workflow
export const DOCUMENT_STATUSES = [
  "pending",
  "received",
  "valid",
  "expired",
  "missing",
] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  pending: "Pending",
  received: "Received",
  valid: "Valid",
  expired: "Expired",
  missing: "Missing",
};

// Activity log actions for full audit trail
export const ACTIVITY_ACTIONS = [
  "created",
  "updated",
  "deleted",
  "document_added",
  "document_updated",
  "document_deleted",
  "status_changed",
  "assigned",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export const ACTIVITY_ACTION_LABELS: Record<ActivityAction, string> = {
  created: "created",
  updated: "updated",
  deleted: "deleted",
  document_added: "added document to",
  document_updated: "updated document for",
  document_deleted: "removed document from",
  status_changed: "changed status of",
  assigned: "assigned",
};

// Entity types for activity log
export const ENTITY_TYPES = ["client", "document"] as const;

export type EntityType = (typeof ENTITY_TYPES)[number];

// Client status (existing)
export const CLIENT_STATUSES = [
  "existing",
  "potential",
  "served_2025",
  "not_potential",
] as const;

export const CLIENT_STATUS_LABELS: Record<string, string> = {
  existing: "Existing Client",
  potential: "Potential",
  served_2025: "Served 2025",
  not_potential: "Not Potential",
};

// Follow-up methods (existing)
export const FOLLOW_UP_METHODS = [
  "email",
  "call",
  "whatsapp",
  "meeting",
] as const;

export const FOLLOW_UP_METHOD_LABELS: Record<string, string> = {
  email: "Email",
  call: "Call",
  whatsapp: "WhatsApp",
  meeting: "Meeting",
};
