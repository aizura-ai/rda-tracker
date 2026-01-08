"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Client } from "@/lib/types";
import { exportClientsToCSV } from "@/lib/export";
import { ExpiryBadge } from "@/components/expiry-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format, parseISO } from "date-fns";
import { ArrowUpDown, User, Download } from "lucide-react";
import { toast } from "sonner";

interface ClientTableProps {
  clients: Client[];
}

type SortField = "company_name" | "client_status" | "trade_license_expiry" | "next_follow_up_date" | "assigned_to_name";
type SortDirection = "asc" | "desc";

const statusColors: Record<string, string> = {
  existing: "bg-green-100 text-green-800",
  potential: "bg-blue-100 text-blue-800",
  served_2025: "bg-gray-100 text-gray-800",
  not_potential: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  existing: "Existing",
  potential: "Potential",
  served_2025: "Served 2025",
  not_potential: "Not Potential",
};

export function ClientTable({ clients }: ClientTableProps) {
  const supabase = createClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>("company_name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Get current user for "My Clients" filter
  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setCurrentUserId(user.id);
    }
    getUser();
  }, [supabase.auth]);

  const filteredClients = useMemo(() => {
    let result = [...clients];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.company_name.toLowerCase().includes(searchLower) ||
          c.contact_person_name?.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((c) => c.client_status === statusFilter);
    }

    // Owner filter
    if (ownerFilter === "mine" && currentUserId) {
      result = result.filter((c) => c.assigned_to === currentUserId);
    } else if (ownerFilter === "unassigned") {
      result = result.filter((c) => !c.assigned_to);
    }

    // Sort
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle nulls
      if (aVal === null) aVal = "";
      if (bVal === null) bVal = "";

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [clients, search, statusFilter, ownerFilter, currentUserId, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <TableHead
      className="cursor-pointer select-none hover:bg-gray-100"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        <ArrowUpDown className="h-4 w-4 text-gray-400" />
      </div>
    </TableHead>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <Input
          placeholder="Search by company or contact..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="existing">Existing</SelectItem>
            <SelectItem value="potential">Potential</SelectItem>
            <SelectItem value="served_2025">Served 2025</SelectItem>
            <SelectItem value="not_potential">Not Potential</SelectItem>
          </SelectContent>
        </Select>
        <Select value={ownerFilter} onValueChange={setOwnerFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Clients" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Clients</SelectItem>
            <SelectItem value="mine">My Clients</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportClientsToCSV(filteredClients);
              toast.success(`Exported ${filteredClients.length} clients`);
            }}
            className="transition-all duration-200 hover:scale-[1.02]"
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableHeader field="company_name">Company</SortableHeader>
              <TableHead>Contact</TableHead>
              <SortableHeader field="client_status">Status</SortableHeader>
              <SortableHeader field="assigned_to_name">Owner</SortableHeader>
              <SortableHeader field="trade_license_expiry">License Expiry</SortableHeader>
              <SortableHeader field="next_follow_up_date">Next Follow-Up</SortableHeader>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredClients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                  No clients found
                </TableCell>
              </TableRow>
            ) : (
              filteredClients.map((client) => (
                <TableRow key={client.id} className="transition-colors hover:bg-gray-50">
                  <TableCell>
                    <Link
                      href={`/clients/${client.id}`}
                      className="font-medium text-rda-burgundy hover:underline"
                    >
                      {client.company_name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {client.contact_person_name || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[client.client_status]}>
                      {statusLabels[client.client_status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {client.assigned_to_name ? (
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <User className="h-3.5 w-3.5" />
                        {client.assigned_to_name}
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <ExpiryBadge expiryDate={client.trade_license_expiry} />
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {client.next_follow_up_date
                      ? format(parseISO(client.next_follow_up_date), "MMM d, yyyy")
                      : "-"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-gray-500">
        Showing {filteredClients.length} of {clients.length} clients
      </p>
    </div>
  );
}
