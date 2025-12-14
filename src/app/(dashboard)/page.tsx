import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DashboardStats } from "@/components/dashboard-stats";
import { ExpiryBadge } from "@/components/expiry-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { format, parseISO } from "date-fns";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Get today's date in ISO format for comparison
  const today = new Date().toISOString().split("T")[0];
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // Fetch stats
  const [
    { count: totalClients },
    { count: followUpsDue },
    { count: expiringSoon },
  ] = await Promise.all([
    supabase.from("clients").select("*", { count: "exact", head: true }),
    supabase
      .from("clients")
      .select("*", { count: "exact", head: true })
      .lte("next_follow_up_date", today),
    supabase
      .from("clients")
      .select("*", { count: "exact", head: true })
      .lte("trade_license_expiry", thirtyDaysFromNow)
      .gte("trade_license_expiry", today),
  ]);

  // Fetch follow-ups due (top 5)
  const { data: followUps } = await supabase
    .from("clients")
    .select("id, company_name, follow_up_method, last_contact_date")
    .lte("next_follow_up_date", today)
    .order("next_follow_up_date", { ascending: true })
    .limit(5);

  // Fetch expiring soon (top 5)
  const { data: expiring } = await supabase
    .from("clients")
    .select("id, company_name, trade_license_expiry")
    .lte("trade_license_expiry", thirtyDaysFromNow)
    .gte("trade_license_expiry", today)
    .order("trade_license_expiry", { ascending: true })
    .limit(5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-600">Overview of your client portfolio</p>
      </div>

      <DashboardStats
        totalClients={totalClients || 0}
        followUpsDue={followUpsDue || 0}
        expiringSoon={expiringSoon || 0}
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Follow-ups Due */}
        <Card>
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
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium">{client.company_name}</p>
                      <p className="text-sm text-gray-500">
                        {client.follow_up_method || "No method set"}
                        {client.last_contact_date &&
                          ` • Last: ${format(parseISO(client.last_contact_date), "MMM d")}`}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No follow-ups due</p>
            )}
          </CardContent>
        </Card>

        {/* Expiring Soon */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Expiring Soon</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/expiring">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {expiring && expiring.length > 0 ? (
              <div className="space-y-3">
                {expiring.map((client) => (
                  <Link
                    key={client.id}
                    href={`/clients/${client.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50"
                  >
                    <p className="font-medium">{client.company_name}</p>
                    <ExpiryBadge expiryDate={client.trade_license_expiry} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No licenses expiring soon</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
