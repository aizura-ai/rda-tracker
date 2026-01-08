import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DashboardStats } from "@/components/dashboard-stats";
import { ExpiryBadge } from "@/components/expiry-badge";
import { ActivityFeed } from "@/components/activity-feed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, FileText } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import type { ActivityLog } from "@/lib/types";
import { DOCUMENT_TYPE_LABELS, type DocumentType } from "@/lib/constants";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Get today's date in ISO format for comparison
  const today = new Date().toISOString().split("T")[0];
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // Fetch all stats in parallel
  const [
    { count: totalClients },
    { count: followUpsDue },
    { count: documentsExpiring },
    followUpsResult,
    expiringDocsResult,
    activityResult,
  ] = await Promise.all([
    supabase.from("clients").select("*", { count: "exact", head: true }),
    supabase
      .from("clients")
      .select("*", { count: "exact", head: true })
      .lte("next_follow_up_date", today),
    supabase
      .from("documents")
      .select("*", { count: "exact", head: true })
      .lte("expiry_date", thirtyDaysFromNow)
      .gte("expiry_date", today),
    // Follow-ups due (top 5)
    supabase
      .from("clients")
      .select("id, company_name, follow_up_method, last_contact_date")
      .lte("next_follow_up_date", today)
      .order("next_follow_up_date", { ascending: true })
      .limit(5),
    // Expiring documents (top 5) - now from documents table
    supabase
      .from("documents")
      .select(`
        id,
        document_type,
        document_name,
        expiry_date,
        clients!inner (
          id,
          company_name
        )
      `)
      .lte("expiry_date", thirtyDaysFromNow)
      .order("expiry_date", { ascending: true })
      .limit(5),
    // Recent activity (top 10)
    supabase
      .from("activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const followUps = followUpsResult.data;
  const expiringDocs = expiringDocsResult.data;
  const activities = (activityResult.data || []) as ActivityLog[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-rda-brown">Overview of your client portfolio</p>
      </div>

      <DashboardStats
        totalClients={totalClients || 0}
        followUpsDue={followUpsDue || 0}
        expiringSoon={documentsExpiring || 0}
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Follow-ups Due */}
        <Card className="transition-all duration-200 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Needs Follow-Up</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/clients?filter=followup">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {followUps && followUps.length > 0 ? (
              <div className="space-y-3">
                {followUps.map((client) => (
                  <Link
                    key={client.id}
                    href={`/clients/${client.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-all duration-200 hover:border-rda-tan/50 hover:bg-rda-tan/10"
                  >
                    <div>
                      <p className="font-medium">{client.company_name}</p>
                      <p className="text-sm text-rda-brown/70">
                        {client.follow_up_method || "No method set"}
                        {client.last_contact_date &&
                          ` • Last: ${format(parseISO(client.last_contact_date), "MMM d")}`}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-rda-brown/70">No follow-ups due</p>
            )}
          </CardContent>
        </Card>

        {/* Documents Expiring Soon */}
        <Card className="transition-all duration-200 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Documents Expiring</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/documents/expiring">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {expiringDocs && expiringDocs.length > 0 ? (
              <div className="space-y-3">
                {expiringDocs.map((doc) => {
                  const client = doc.clients as unknown as {
                    id: string;
                    company_name: string;
                  };
                  const daysLeft = doc.expiry_date
                    ? differenceInDays(parseISO(doc.expiry_date), new Date())
                    : null;
                  return (
                    <Link
                      key={doc.id}
                      href={`/clients/${client.id}`}
                      className="flex items-center justify-between rounded-lg border p-3 transition-all duration-200 hover:border-rda-tan/50 hover:bg-rda-tan/10"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-rda-tan" />
                        <div>
                          <p className="font-medium">
                            {doc.document_name ||
                              DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                          </p>
                          <p className="text-sm text-rda-brown/70">
                            {client.company_name}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          daysLeft !== null && daysLeft <= 10
                            ? "destructive"
                            : "default"
                        }
                      >
                        {daysLeft !== null ? `${daysLeft}d` : "N/A"}
                      </Badge>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-rda-brown/70">No documents expiring soon</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="transition-all duration-200 hover:shadow-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {activities.length > 0 ? (
              <ActivityFeed activities={activities} showTitle={false} maxItems={5} />
            ) : (
              <div className="p-6 text-center text-sm text-rda-brown/70">
                No recent activity
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
