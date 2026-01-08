import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { format, parseISO, differenceInDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, AlertTriangle, ExternalLink } from "lucide-react";
import { DOCUMENT_TYPE_LABELS, type DocumentType } from "@/lib/constants";

// Get expiry badge variant and text
function getExpiryInfo(expiryDate: string | null) {
  if (!expiryDate) {
    return { variant: "secondary" as const, text: "No expiry", daysLeft: null };
  }

  const today = new Date();
  const expiry = parseISO(expiryDate);
  const daysUntil = differenceInDays(expiry, today);

  if (daysUntil < 0) {
    return {
      variant: "destructive" as const,
      text: `${Math.abs(daysUntil)}d overdue`,
      daysLeft: daysUntil,
    };
  } else if (daysUntil <= 10) {
    return {
      variant: "destructive" as const,
      text: `${daysUntil}d left`,
      daysLeft: daysUntil,
    };
  } else if (daysUntil <= 30) {
    return {
      variant: "default" as const,
      text: `${daysUntil}d left`,
      daysLeft: daysUntil,
    };
  } else if (daysUntil <= 90) {
    return {
      variant: "outline" as const,
      text: `${daysUntil}d left`,
      daysLeft: daysUntil,
    };
  } else {
    return {
      variant: "secondary" as const,
      text: `${daysUntil}d left`,
      daysLeft: daysUntil,
    };
  }
}

export default async function DocumentsExpiringPage() {
  const supabase = await createClient();

  // Get today and date ranges
  const today = new Date().toISOString().split("T")[0];
  const ninetyDaysFromNow = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // Fetch all documents expiring within 90 days or already expired
  // Join with clients to get company name
  const { data: documents, error } = await supabase
    .from("documents")
    .select(
      `
      id,
      client_id,
      document_type,
      document_name,
      expiry_date,
      status,
      clients!inner (
        id,
        company_name
      )
    `
    )
    .not("expiry_date", "is", null)
    .lte("expiry_date", ninetyDaysFromNow)
    .order("expiry_date", { ascending: true });

  if (error) {
    console.error("Error fetching documents:", error);
  }

  // Group documents by urgency
  const expired: typeof documents = [];
  const critical: typeof documents = []; // <= 10 days
  const warning: typeof documents = []; // 11-30 days
  const upcoming: typeof documents = []; // 31-90 days

  documents?.forEach((doc) => {
    const info = getExpiryInfo(doc.expiry_date);
    if (info.daysLeft === null) return;

    if (info.daysLeft < 0) {
      expired.push(doc);
    } else if (info.daysLeft <= 10) {
      critical.push(doc);
    } else if (info.daysLeft <= 30) {
      warning.push(doc);
    } else {
      upcoming.push(doc);
    }
  });

  const totalExpiring =
    expired.length + critical.length + warning.length + upcoming.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Documents Expiring</h1>
        <p className="text-rda-brown">
          Track all documents expiring across all clients
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-800">
              Expired
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {expired.length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-800">
              Critical (≤10 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {critical.length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-800">
              Warning (11-30 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {warning.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rda-brown">
              Upcoming (31-90 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {upcoming.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Documents Table */}
      {totalExpiring === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="mx-auto h-12 w-12 text-rda-tan" />
            <h3 className="mt-4 text-lg font-medium">No documents expiring</h3>
            <p className="mt-2 text-sm text-rda-brown/70">
              All documents are valid for more than 90 days
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              All Expiring Documents ({totalExpiring})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Expired first */}
                {expired.map((doc) => {
                  const info = getExpiryInfo(doc.expiry_date);
                  const client = doc.clients as unknown as {
                    id: string;
                    company_name: string;
                  };
                  return (
                    <TableRow
                      key={doc.id}
                      className="bg-red-50 transition-colors hover:bg-red-100"
                    >
                      <TableCell className="font-medium">
                        {doc.document_name ||
                          DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>{client.company_name}</TableCell>
                      <TableCell>
                        {DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>
                        {doc.expiry_date &&
                          format(parseISO(doc.expiry_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={info.variant}>{info.text}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/clients/${client.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {/* Critical */}
                {critical.map((doc) => {
                  const info = getExpiryInfo(doc.expiry_date);
                  const client = doc.clients as unknown as {
                    id: string;
                    company_name: string;
                  };
                  return (
                    <TableRow
                      key={doc.id}
                      className="bg-red-50/50 transition-colors hover:bg-red-100"
                    >
                      <TableCell className="font-medium">
                        {doc.document_name ||
                          DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>{client.company_name}</TableCell>
                      <TableCell>
                        {DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>
                        {doc.expiry_date &&
                          format(parseISO(doc.expiry_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={info.variant}>{info.text}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/clients/${client.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {/* Warning */}
                {warning.map((doc) => {
                  const info = getExpiryInfo(doc.expiry_date);
                  const client = doc.clients as unknown as {
                    id: string;
                    company_name: string;
                  };
                  return (
                    <TableRow
                      key={doc.id}
                      className="bg-yellow-50/50 transition-colors hover:bg-yellow-100"
                    >
                      <TableCell className="font-medium">
                        {doc.document_name ||
                          DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>{client.company_name}</TableCell>
                      <TableCell>
                        {DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>
                        {doc.expiry_date &&
                          format(parseISO(doc.expiry_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={info.variant}>{info.text}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/clients/${client.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {/* Upcoming */}
                {upcoming.map((doc) => {
                  const info = getExpiryInfo(doc.expiry_date);
                  const client = doc.clients as unknown as {
                    id: string;
                    company_name: string;
                  };
                  return (
                    <TableRow
                      key={doc.id}
                      className="transition-colors hover:bg-rda-tan/10"
                    >
                      <TableCell className="font-medium">
                        {doc.document_name ||
                          DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>{client.company_name}</TableCell>
                      <TableCell>
                        {DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </TableCell>
                      <TableCell>
                        {doc.expiry_date &&
                          format(parseISO(doc.expiry_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={info.variant}>{info.text}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/clients/${client.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
