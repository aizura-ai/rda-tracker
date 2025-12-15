"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";

/**
 * Skeleton loader for stat cards on dashboard
 */
export function SkeletonStatCard() {
  return (
    <Card className="transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
      </CardHeader>
      <CardContent>
        <div className="h-8 w-16 animate-pulse rounded bg-gray-200" />
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton loader for a single table row
 */
export function SkeletonTableRow({ columns = 5 }: { columns?: number }) {
  return (
    <tr className="border-b">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        </td>
      ))}
    </tr>
  );
}

/**
 * Skeleton loader for client table
 */
export function SkeletonClientTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-md border">
      <div className="border-b bg-gray-50 px-4 py-3">
        <div className="flex gap-4">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
      <table className="w-full">
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonTableRow key={i} columns={5} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Skeleton loader for activity feed item
 */
export function SkeletonActivityItem() {
  return (
    <div className="flex items-start gap-3 rounded-lg border p-3">
      <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-1/4 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}

/**
 * Skeleton loader for activity feed
 */
export function SkeletonActivityFeed({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }).map((_, i) => (
        <SkeletonActivityItem key={i} />
      ))}
    </div>
  );
}

/**
 * Skeleton loader for document list item
 */
export function SkeletonDocumentItem() {
  return (
    <div className="flex items-center justify-between rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 animate-pulse rounded bg-gray-200" />
        <div className="space-y-2">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
      <div className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
    </div>
  );
}

/**
 * Skeleton loader for document list
 */
export function SkeletonDocumentList({ items = 4 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }).map((_, i) => (
        <SkeletonDocumentItem key={i} />
      ))}
    </div>
  );
}

/**
 * Skeleton loader for client detail page
 */
export function SkeletonClientDetail() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-64 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-20 animate-pulse rounded bg-gray-200" />
          <div className="h-10 w-20 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      {/* Info cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
          </CardContent>
        </Card>
      </div>

      {/* Documents section */}
      <Card>
        <CardHeader>
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
        </CardHeader>
        <CardContent>
          <SkeletonDocumentList items={3} />
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Skeleton loader for dashboard stats
 */
export function SkeletonDashboardStats() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <SkeletonStatCard />
      <SkeletonStatCard />
      <SkeletonStatCard />
    </div>
  );
}

/**
 * Skeleton loader for dashboard lists
 */
export function SkeletonDashboardList({ items = 5 }: { items?: number }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
        <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: items }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="space-y-1">
                <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
              </div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
