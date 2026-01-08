import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ExpiryBadge } from "@/components/expiry-badge";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format, parseISO } from "date-fns";

interface PageProps {
  searchParams: Promise<{ days?: string }>;
}

export default async function ExpiringPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const daysFilter = params.days || "30";
  const supabase = await createClient();

  const today = new Date().toISOString().split("T")[0];
  const filterDate = new Date(
    Date.now() + parseInt(daysFilter) * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .split("T")[0];

  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, company_name, industry, trade_license_expiry, client_status")
    .lte("trade_license_expiry", filterDate)
    .order("trade_license_expiry", { ascending: true });

  if (error) {
    console.error("Error fetching clients:", error);
  }

  // Separate expired and upcoming
  const expired = clients?.filter(
    (c) => c.trade_license_expiry && c.trade_license_expiry < today
  ) || [];
  const upcoming = clients?.filter(
    (c) => c.trade_license_expiry && c.trade_license_expiry >= today
  ) || [];

  const filters = [
    { label: "7 Days", value: "7" },
    { label: "30 Days", value: "30" },
    { label: "90 Days", value: "90" },
    { label: "All", value: "365" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Expiring Licenses</h1>
        <p className="text-rda-brown">Track trade license expirations</p>
      </div>

      <div className="flex gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.value}
            href={`/expiring?days=${filter.value}`}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              daysFilter === filter.value
                ? "bg-rda-burgundy text-rda-offwhite"
                : "bg-rda-tan/20 text-rda-brown hover:bg-rda-tan/30"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {expired.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-red-600">
            Expired ({expired.length})
          </h2>
          <div className="rounded-md border bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Expired On</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expired.map((client) => (
                  <TableRow key={client.id} className="bg-red-50">
                    <TableCell>
                      <Link
                        href={`/clients/${client.id}`}
                        className="font-medium text-rda-burgundy hover:underline"
                      >
                        {client.company_name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {client.industry || "-"}
                    </TableCell>
                    <TableCell>
                      <ExpiryBadge expiryDate={client.trade_license_expiry} />
                    </TableCell>
                    <TableCell>
                      <Badge variant="destructive">Expired</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">
          Expiring in {daysFilter} Days ({upcoming.length})
        </h2>
        <div className="rounded-md border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Days Left</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcoming.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                    No licenses expiring in this period
                  </TableCell>
                </TableRow>
              ) : (
                upcoming.map((client) => (
                  <TableRow key={client.id} className="hover:bg-rda-tan/10">
                    <TableCell>
                      <Link
                        href={`/clients/${client.id}`}
                        className="font-medium text-rda-burgundy hover:underline"
                      >
                        {client.company_name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {client.industry || "-"}
                    </TableCell>
                    <TableCell>
                      {client.trade_license_expiry &&
                        format(parseISO(client.trade_license_expiry), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <ExpiryBadge
                        expiryDate={client.trade_license_expiry}
                        showDate={false}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
