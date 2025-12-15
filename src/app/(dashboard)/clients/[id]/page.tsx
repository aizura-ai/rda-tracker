import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ClientForm } from "@/components/client-form";
import { DeleteClientButton } from "./delete-button";
import { DocumentList } from "@/components/document-list";
import { ActivityTimeline } from "@/components/activity-feed";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, FileText, Activity, Settings } from "lucide-react";
import type { Document, ActivityLog } from "@/lib/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ClientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch client, documents, and activity in parallel
  const [clientResult, documentsResult, activityResult] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).single(),
    supabase
      .from("documents")
      .select("*")
      .eq("client_id", id)
      .order("expiry_date", { ascending: true }),
    supabase
      .from("activity_log")
      .select("*")
      .eq("entity_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const { data: client, error } = clientResult;
  const documents = (documentsResult.data || []) as Document[];
  const activities = (activityResult.data || []) as ActivityLog[];

  if (error || !client) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/clients">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{client.company_name}</h1>
            <p className="text-gray-600">
              {client.industry || "No industry"} • {client.client_status}
            </p>
          </div>
        </div>
        <DeleteClientButton clientId={client.id} clientName={client.company_name} />
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details" className="gap-2">
            <Settings className="h-4 w-4" />
            Details
          </TabsTrigger>
          <TabsTrigger value="documents" className="gap-2">
            <FileText className="h-4 w-4" />
            Documents ({documents.length})
          </TabsTrigger>
          <TabsTrigger value="activity" className="gap-2">
            <Activity className="h-4 w-4" />
            Activity
          </TabsTrigger>
        </TabsList>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-4">
          <ClientForm client={client} mode="edit" />
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card>
            <CardContent className="pt-6">
              <DocumentList
                documents={documents}
                clientId={client.id}
                clientName={client.company_name}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activity History</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityTimeline activities={activities} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
