import { Client } from "./types";

/**
 * Convert clients array to CSV format
 */
export function clientsToCSV(clients: Client[]): string {
  // Define headers
  const headers = [
    "Company Name",
    "Industry",
    "Contact Person",
    "Phone",
    "Email",
    "Status",
    "Referred By",
    "Trade License Expiry",
    "Follow-Up Method",
    "Last Contact Date",
    "Last Contact Result",
    "Next Follow-Up",
    "Assigned To",
    "Notes",
    "Created At",
  ];

  // Map status values to readable labels
  const statusLabels: Record<string, string> = {
    existing: "Existing Client",
    potential: "Potential",
    served_2025: "Served 2025",
    not_potential: "Not Potential",
  };

  // Map follow-up methods to readable labels
  const methodLabels: Record<string, string> = {
    email: "Email",
    call: "Call",
    whatsapp: "WhatsApp",
    meeting: "Meeting",
  };

  // Format date for Excel
  const formatDate = (date: string | null): string => {
    if (!date) return "";
    return date.split("T")[0]; // YYYY-MM-DD format
  };

  // Escape CSV field (handle commas, quotes, newlines)
  const escapeField = (value: string | null | undefined): string => {
    if (value === null || value === undefined) return "";
    const str = String(value);
    // If field contains comma, quote, or newline, wrap in quotes
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // Build rows
  const rows = clients.map((client) => [
    escapeField(client.company_name),
    escapeField(client.industry),
    escapeField(client.contact_person_name),
    escapeField(client.contact_number),
    escapeField(client.email),
    escapeField(statusLabels[client.client_status] || client.client_status),
    escapeField(client.referred_by),
    formatDate(client.trade_license_expiry),
    escapeField(client.follow_up_method ? methodLabels[client.follow_up_method] : ""),
    formatDate(client.last_contact_date),
    escapeField(client.last_contact_result),
    formatDate(client.next_follow_up_date),
    escapeField(client.assigned_to_name),
    escapeField(client.notes),
    formatDate(client.created_at),
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  return csvContent;
}

/**
 * Download CSV file
 */
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export clients to CSV file
 */
export function exportClientsToCSV(clients: Client[]): void {
  const csv = clientsToCSV(clients);
  const date = new Date().toISOString().split("T")[0];
  downloadCSV(csv, `rda-clients-${date}.csv`);
}
