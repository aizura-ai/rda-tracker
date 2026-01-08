"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Client, ClientStatus, FollowUpMethod } from "@/lib/types";
import { logClientCreatedClient, logClientUpdatedClient } from "@/lib/activity-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
}

interface ClientFormProps {
  client?: Client;
  mode: "create" | "edit";
}

export function ClientForm({ client, mode }: ClientFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Fetch available users for assignment
  useEffect(() => {
    async function fetchUsers() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUser({ id: user.id, email: user.email || "" });
        // For now, just include current user in the list
        // In production, you'd fetch all users from profiles table
        setUsers([{ id: user.id, email: user.email || "" }]);
      }
    }
    fetchUsers();
  }, [supabase.auth]);

  const [formData, setFormData] = useState({
    company_name: client?.company_name || "",
    industry: client?.industry || "",
    contact_person_name: client?.contact_person_name || "",
    contact_number: client?.contact_number || "",
    email: client?.email || "",
    referred_by: client?.referred_by || "",
    trade_license_expiry: client?.trade_license_expiry || "",
    client_status: client?.client_status || "potential",
    follow_up_method: client?.follow_up_method || null,
    last_contact_date: client?.last_contact_date || "",
    last_contact_result: client?.last_contact_result || "",
    next_follow_up_date: client?.next_follow_up_date || "",
    notes: client?.notes || "",
    assigned_to: client?.assigned_to || "",
    assigned_to_name: client?.assigned_to_name || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Clean up empty strings to null for optional fields
    const cleanedData = {
      ...formData,
      industry: formData.industry || null,
      contact_person_name: formData.contact_person_name || null,
      contact_number: formData.contact_number || null,
      email: formData.email || null,
      referred_by: formData.referred_by || null,
      trade_license_expiry: formData.trade_license_expiry || null,
      follow_up_method: formData.follow_up_method || null,
      last_contact_date: formData.last_contact_date || null,
      last_contact_result: formData.last_contact_result || null,
      next_follow_up_date: formData.next_follow_up_date || null,
      notes: formData.notes || null,
      assigned_to: formData.assigned_to || null,
      assigned_to_name: formData.assigned_to_name || null,
    };

    if (mode === "create") {
      const { data, error } = await supabase
        .from("clients")
        .insert(cleanedData)
        .select()
        .single();

      if (error) {
        toast.error("Failed to create client");
        setLoading(false);
        return;
      }

      // Log activity
      await logClientCreatedClient(data.id, data.company_name, cleanedData);

      toast.success("Client created successfully");
      router.push(`/clients/${data.id}`);
    } else {
      // Store old data for activity log
      const oldData = { ...client };

      const { error } = await supabase
        .from("clients")
        .update(cleanedData)
        .eq("id", client!.id);

      if (error) {
        toast.error("Failed to update client");
        setLoading(false);
        return;
      }

      // Log activity with before/after values
      await logClientUpdatedClient(
        client!.id,
        cleanedData.company_name,
        oldData as Record<string, unknown>,
        cleanedData as Record<string, unknown>
      );

      toast.success("Client updated successfully");
      router.refresh();
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="company_name">Company Name *</Label>
            <Input
              id="company_name"
              value={formData.company_name}
              onChange={(e) =>
                setFormData({ ...formData, company_name: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">Industry</Label>
            <Input
              id="industry"
              value={formData.industry}
              onChange={(e) =>
                setFormData({ ...formData, industry: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="client_status">Status *</Label>
            <Select
              value={formData.client_status}
              onValueChange={(value: ClientStatus) =>
                setFormData({ ...formData, client_status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="existing">Existing Client</SelectItem>
                <SelectItem value="potential">Potential Client</SelectItem>
                <SelectItem value="served_2025">Served 2025</SelectItem>
                <SelectItem value="not_potential">Not Potential</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="referred_by">Referred By</Label>
            <Input
              id="referred_by"
              value={formData.referred_by}
              onChange={(e) =>
                setFormData({ ...formData, referred_by: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="assigned_to">Assigned To</Label>
            <Select
              value={formData.assigned_to || "unassigned"}
              onValueChange={(value) => {
                if (value === "unassigned") {
                  setFormData({ ...formData, assigned_to: "", assigned_to_name: "" });
                } else {
                  const user = users.find((u) => u.id === value);
                  setFormData({
                    ...formData,
                    assigned_to: value,
                    assigned_to_name: user?.email.split("@")[0] || "",
                  });
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select owner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.email.split("@")[0]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contact_person_name">Contact Person</Label>
            <Input
              id="contact_person_name"
              value={formData.contact_person_name}
              onChange={(e) =>
                setFormData({ ...formData, contact_person_name: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_number">Phone Number</Label>
            <Input
              id="contact_number"
              value={formData.contact_number}
              onChange={(e) =>
                setFormData({ ...formData, contact_number: e.target.value })
              }
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Follow-Up & Compliance</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="trade_license_expiry">Trade License Expiry</Label>
            <Input
              id="trade_license_expiry"
              type="date"
              value={formData.trade_license_expiry}
              onChange={(e) =>
                setFormData({ ...formData, trade_license_expiry: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="follow_up_method">Follow-Up Method</Label>
            <Select
              value={formData.follow_up_method || "none"}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  follow_up_method: value === "none" ? null : (value as FollowUpMethod),
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not set</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="call">Call</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="meeting">Meeting</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="last_contact_date">Last Contact Date</Label>
            <Input
              id="last_contact_date"
              type="date"
              value={formData.last_contact_date}
              onChange={(e) =>
                setFormData({ ...formData, last_contact_date: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="next_follow_up_date">Next Follow-Up Date</Label>
            <Input
              id="next_follow_up_date"
              type="date"
              value={formData.next_follow_up_date}
              onChange={(e) =>
                setFormData({ ...formData, next_follow_up_date: e.target.value })
              }
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="last_contact_result">Last Contact Result</Label>
            <Input
              id="last_contact_result"
              value={formData.last_contact_result}
              onChange={(e) =>
                setFormData({ ...formData, last_contact_result: e.target.value })
              }
              placeholder="e.g., Proposal sent, Awaiting feedback"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={4}
            placeholder="Additional notes about this client..."
          />
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading
            ? mode === "create"
              ? "Creating..."
              : "Saving..."
            : mode === "create"
            ? "Create Client"
            : "Save Changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
