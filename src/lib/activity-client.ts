import { createClient } from "@/lib/supabase/client";
import type { ActivityAction, EntityType } from "./constants";

interface LogActivityParams {
  action: ActivityAction;
  entityType: EntityType;
  entityId: string;
  entityName: string;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
}

/**
 * Calculate which fields changed between old and new values
 */
function getChangedFields(
  oldValues: Record<string, unknown> | null | undefined,
  newValues: Record<string, unknown> | null | undefined
): string[] {
  if (!oldValues || !newValues) return [];

  const changedFields: string[] = [];

  // Get all keys from both objects
  const allKeys = new Set([
    ...Object.keys(oldValues),
    ...Object.keys(newValues),
  ]);

  for (const key of allKeys) {
    // Skip internal fields
    if (["id", "created_at", "updated_at"].includes(key)) continue;

    const oldVal = oldValues[key];
    const newVal = newValues[key];

    // Simple comparison (works for primitives)
    if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      changedFields.push(key);
    }
  }

  return changedFields;
}

/**
 * Log an activity to the activity_log table (CLIENT-SIDE version)
 * Uses browser Supabase client - safe to use in "use client" components
 */
export async function logActivityClient({
  action,
  entityType,
  entityId,
  entityName,
  oldValues = null,
  newValues = null,
}: LogActivityParams): Promise<void> {
  try {
    const supabase = createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Calculate changed fields for updates
    const changedFields =
      action === "updated" || action === "document_updated"
        ? getChangedFields(oldValues, newValues)
        : null;

    // Insert activity log entry
    const { error } = await supabase.from("activity_log").insert({
      user_id: user?.id || null,
      user_email: user?.email || "System",
      action,
      entity_type: entityType,
      entity_id: entityId,
      entity_name: entityName,
      old_values: oldValues,
      new_values: newValues,
      changed_fields: changedFields,
    });

    if (error) {
      console.error("Failed to log activity:", error);
    }
  } catch (err) {
    // Don't throw - activity logging should not break main operations
    console.error("Activity logging error:", err);
  }
}

/**
 * Helper to log document addition (CLIENT-SIDE)
 */
export async function logDocumentAddedClient(
  clientId: string,
  clientName: string,
  documentData: Record<string, unknown>
): Promise<void> {
  await logActivityClient({
    action: "document_added",
    entityType: "client",
    entityId: clientId,
    entityName: clientName,
    newValues: documentData,
  });
}

/**
 * Helper to log document update (CLIENT-SIDE)
 */
export async function logDocumentUpdatedClient(
  clientId: string,
  clientName: string,
  oldData: Record<string, unknown>,
  newData: Record<string, unknown>
): Promise<void> {
  await logActivityClient({
    action: "document_updated",
    entityType: "client",
    entityId: clientId,
    entityName: clientName,
    oldValues: oldData,
    newValues: newData,
  });
}

/**
 * Helper to log document deletion (CLIENT-SIDE)
 */
export async function logDocumentDeletedClient(
  clientId: string,
  clientName: string,
  documentData: Record<string, unknown>
): Promise<void> {
  await logActivityClient({
    action: "document_deleted",
    entityType: "client",
    entityId: clientId,
    entityName: clientName,
    oldValues: documentData,
  });
}

/**
 * Helper to log client creation (CLIENT-SIDE)
 */
export async function logClientCreatedClient(
  clientId: string,
  clientName: string,
  clientData: Record<string, unknown>
): Promise<void> {
  await logActivityClient({
    action: "created",
    entityType: "client",
    entityId: clientId,
    entityName: clientName,
    newValues: clientData,
  });
}

/**
 * Helper to log client update (CLIENT-SIDE)
 */
export async function logClientUpdatedClient(
  clientId: string,
  clientName: string,
  oldData: Record<string, unknown>,
  newData: Record<string, unknown>
): Promise<void> {
  await logActivityClient({
    action: "updated",
    entityType: "client",
    entityId: clientId,
    entityName: clientName,
    oldValues: oldData,
    newValues: newData,
  });
}
