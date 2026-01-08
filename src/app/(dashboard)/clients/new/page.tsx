import Link from "next/link";
import { ClientForm } from "@/components/client-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NewClientPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/clients">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Add New Client</h1>
          <p className="text-rda-brown">Create a new client record</p>
        </div>
      </div>

      <ClientForm mode="create" />
    </div>
  );
}
