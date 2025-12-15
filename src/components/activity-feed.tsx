"use client";

import { formatDistanceToNow, parseISO } from "date-fns";
import {
  UserPlus,
  Pencil,
  Trash2,
  FileText,
  FilePlus,
  FileEdit,
  FileX,
  UserCheck,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ActivityLog } from "@/lib/types";
import type { ActivityAction } from "@/lib/constants";
import { ACTIVITY_ACTION_LABELS } from "@/lib/constants";

interface ActivityFeedProps {
  activities: ActivityLog[];
  showTitle?: boolean;
  maxItems?: number;
}

// Get icon for activity action
function getActivityIcon(action: ActivityAction) {
  switch (action) {
    case "created":
      return <UserPlus className="h-4 w-4 text-green-500" />;
    case "updated":
      return <Pencil className="h-4 w-4 text-blue-500" />;
    case "deleted":
      return <Trash2 className="h-4 w-4 text-red-500" />;
    case "document_added":
      return <FilePlus className="h-4 w-4 text-green-500" />;
    case "document_updated":
      return <FileEdit className="h-4 w-4 text-blue-500" />;
    case "document_deleted":
      return <FileX className="h-4 w-4 text-red-500" />;
    case "status_changed":
      return <Activity className="h-4 w-4 text-purple-500" />;
    case "assigned":
      return <UserCheck className="h-4 w-4 text-teal-500" />;
    default:
      return <FileText className="h-4 w-4 text-gray-500" />;
  }
}

// Get background color for activity type
function getActivityBg(action: ActivityAction) {
  switch (action) {
    case "created":
    case "document_added":
      return "bg-green-50";
    case "updated":
    case "document_updated":
      return "bg-blue-50";
    case "deleted":
    case "document_deleted":
      return "bg-red-50";
    case "status_changed":
      return "bg-purple-50";
    case "assigned":
      return "bg-teal-50";
    default:
      return "bg-gray-50";
  }
}

// Format changed fields for display
function formatChangedFields(
  changedFields: string[] | null,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null
) {
  if (!changedFields || changedFields.length === 0) return null;

  return changedFields.map((field) => {
    const oldVal = oldValues?.[field];
    const newVal = newValues?.[field];

    // Format field name for display
    const fieldName = field
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    return (
      <div key={field} className="text-xs text-gray-500">
        <span className="font-medium">{fieldName}:</span>{" "}
        {oldVal !== undefined && (
          <>
            <span className="line-through text-red-400">
              {String(oldVal || "empty")}
            </span>
            {" → "}
          </>
        )}
        <span className="text-green-600">{String(newVal || "empty")}</span>
      </div>
    );
  });
}

export function ActivityFeed({
  activities,
  showTitle = true,
  maxItems,
}: ActivityFeedProps) {
  const displayActivities = maxItems ? activities.slice(0, maxItems) : activities;

  if (displayActivities.length === 0) {
    return (
      <Card>
        {showTitle && (
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="py-8 text-center">
            <Activity className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">No activity yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
      )}
      <CardContent className="p-0">
        <div className="divide-y">
          {displayActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 p-4 transition-colors duration-200 hover:bg-gray-50"
            >
              {/* Icon */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${getActivityBg(activity.action as ActivityAction)}`}
              >
                {getActivityIcon(activity.action as ActivityAction)}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm">
                      <span className="font-medium">
                        {activity.user_email?.split("@")[0] || "System"}
                      </span>{" "}
                      <span className="text-gray-600">
                        {ACTIVITY_ACTION_LABELS[activity.action as ActivityAction]}
                      </span>{" "}
                      {activity.entity_name && (
                        <span className="font-medium text-gray-900">
                          {activity.entity_name}
                        </span>
                      )}
                    </p>

                    {/* Changed fields details */}
                    {activity.changed_fields &&
                      activity.changed_fields.length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {formatChangedFields(
                            activity.changed_fields,
                            activity.old_values,
                            activity.new_values
                          )}
                        </div>
                      )}
                  </div>

                  {/* Timestamp */}
                  <span className="shrink-0 text-xs text-gray-400">
                    {formatDistanceToNow(parseISO(activity.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Show more indicator if truncated */}
        {maxItems && activities.length > maxItems && (
          <div className="border-t p-3 text-center">
            <span className="text-xs text-gray-500">
              +{activities.length - maxItems} more activities
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Compact version for client detail page
export function ActivityTimeline({ activities }: { activities: ActivityLog[] }) {
  if (activities.length === 0) {
    return (
      <div className="py-8 text-center">
        <Activity className="mx-auto h-12 w-12 text-gray-300" />
        <p className="mt-2 text-sm text-gray-500">No activity for this client</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={activity.id} className="relative flex gap-4">
          {/* Timeline line */}
          {index < activities.length - 1 && (
            <div className="absolute left-4 top-8 h-full w-0.5 bg-gray-200" />
          )}

          {/* Icon */}
          <div
            className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${getActivityBg(activity.action as ActivityAction)}`}
          >
            {getActivityIcon(activity.action as ActivityAction)}
          </div>

          {/* Content */}
          <div className="flex-1 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {activity.user_email?.split("@")[0] || "System"}
              </span>
              <Badge variant="outline" className="text-xs">
                {ACTIVITY_ACTION_LABELS[activity.action as ActivityAction]}
              </Badge>
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(parseISO(activity.created_at), {
                  addSuffix: true,
                })}
              </span>
            </div>

            {/* Changed fields */}
            {activity.changed_fields && activity.changed_fields.length > 0 && (
              <div className="mt-2 rounded-lg bg-gray-50 p-3">
                {formatChangedFields(
                  activity.changed_fields,
                  activity.old_values,
                  activity.new_values
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
