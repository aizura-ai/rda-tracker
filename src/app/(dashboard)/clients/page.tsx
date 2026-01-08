import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ClientTable } from "@/components/client-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function ClientsPage() {
  const supabase = await createClient();

  const { data: clients, error } = await supabase
    .from("clients")
    .select("*")
    .order("company_name", { ascending: true });

  if (error) {
    console.error("Error fetching clients:", error);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-rda-brown">Manage your client portfolio</p>
        </div>
        <Button asChild>
          <Link href="/clients/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Client
          </Link>
        </Button>
      </div>

      <ClientTable clients={clients || []} />
    </div>
  );
}
