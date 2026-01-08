"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO, differenceInDays } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
  DOCUMENT_STATUSES,
  DOCUMENT_STATUS_LABELS,
  type DocumentType,
  type DocumentStatus,
} from "@/lib/constants";
import type { Document } from "@/lib/types";
import { logDocumentAddedClient, logDocumentUpdatedClient, logDocumentDeletedClient } from "@/lib/activity-client";

interface DocumentListProps {
  documents: Document[];
  clientId: string;
  clientName: string;
}

// Get icon for document type
function getDocumentIcon(type: DocumentType) {
  return <FileText className="h-5 w-5 text-gray-500" />;
}

// Get status icon
function getStatusIcon(status: DocumentStatus) {
  switch (status) {
    case "valid":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case "expired":
      return <XCircle className="h-4 w-4 text-red-500" />;
    case "pending":
      return <Clock className="h-4 w-4 text-yellow-500" />;
    case "missing":
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    case "received":
      return <CheckCircle className="h-4 w-4 text-blue-500" />;
    default:
      return <Clock className="h-4 w-4 text-gray-500" />;
  }
}

// Get expiry badge variant
function getExpiryBadge(expiryDate: string | null) {
  if (!expiryDate) {
    return { variant: "secondary" as const, text: "No expiry" };
  }

  const today = new Date();
  const expiry = parseISO(expiryDate);
  const daysUntil = differenceInDays(expiry, today);

  if (daysUntil < 0) {
    return { variant: "destructive" as const, text: "Expired" };
  } else if (daysUntil <= 10) {
    return { variant: "destructive" as const, text: `${daysUntil}d left` };
  } else if (daysUntil <= 30) {
    return { variant: "default" as const, text: `${daysUntil}d left` };
  } else if (daysUntil <= 90) {
    return { variant: "outline" as const, text: `${daysUntil}d left` };
  } else {
    return { variant: "secondary" as const, text: format(expiry, "MMM d, yyyy") };
  }
}

export function DocumentList({ documents, clientId, clientName }: DocumentListProps) {
  const router = useRouter();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [deleteDoc, setDeleteDoc] = useState<Document | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    document_type: "trade_license" as DocumentType,
    document_name: "",
    expiry_date: "",
    status: "pending" as DocumentStatus,
    notes: "",
  });

  const resetForm = () => {
    setFormData({
      document_type: "trade_license",
      document_name: "",
      expiry_date: "",
      status: "pending",
      notes: "",
    });
  };

  const handleAdd = async () => {
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("documents")
        .insert({
          client_id: clientId,
          document_type: formData.document_type,
          document_name: formData.document_name || DOCUMENT_TYPE_LABELS[formData.document_type],
          expiry_date: formData.expiry_date || null,
          status: formData.status,
          notes: formData.notes || null,
        })
        .select()
        .single();

      if (error) throw error;

      // Log activity
      await logDocumentAddedClient(clientId, clientName, {
        document_type: formData.document_type,
        document_name: formData.document_name || DOCUMENT_TYPE_LABELS[formData.document_type],
        expiry_date: formData.expiry_date || null,
      });

      toast.success("Document added successfully");
      setIsAddOpen(false);
      resetForm();
      router.refresh();
    } catch (err) {
      console.error("Error adding document:", err);
      toast.error("Failed to add document");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editingDoc) return;

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const oldData = { ...editingDoc };

      const { error } = await supabase
        .from("documents")
        .update({
          document_type: formData.document_type,
          document_name: formData.document_name || DOCUMENT_TYPE_LABELS[formData.document_type],
          expiry_date: formData.expiry_date || null,
          status: formData.status,
          notes: formData.notes || null,
        })
        .eq("id", editingDoc.id);

      if (error) throw error;

      // Log activity
      await logDocumentUpdatedClient(clientId, clientName, oldData, {
        document_type: formData.document_type,
        document_name: formData.document_name,
        expiry_date: formData.expiry_date,
        status: formData.status,
      });

      toast.success("Document updated successfully");
      setEditingDoc(null);
      resetForm();
      router.refresh();
    } catch (err) {
      console.error("Error updating document:", err);
      toast.error("Failed to update document");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDoc) return;

    setIsSubmitting(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("documents")
        .delete()
        .eq("id", deleteDoc.id);

      if (error) throw error;

      // Log activity
      await logDocumentDeletedClient(clientId, clientName, {
        document_type: deleteDoc.document_type,
        document_name: deleteDoc.document_name,
      });

      toast.success("Document deleted");
      setDeleteDoc(null);
      router.refresh();
    } catch (err) {
      console.error("Error deleting document:", err);
      toast.error("Failed to delete document");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditDialog = (doc: Document) => {
    setFormData({
      document_type: doc.document_type as DocumentType,
      document_name: doc.document_name || "",
      expiry_date: doc.expiry_date || "",
      status: doc.status as DocumentStatus,
      notes: doc.notes || "",
    });
    setEditingDoc(doc);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Documents</h3>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="transition-all duration-200 hover:scale-[1.02]"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Document
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Document</DialogTitle>
              <DialogDescription>
                Add a new document to track for {clientName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Document Type</Label>
                <Select
                  value={formData.document_type}
                  onValueChange={(v) =>
                    setFormData({ ...formData, document_type: v as DocumentType })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {DOCUMENT_TYPE_LABELS[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Document Name (optional)</Label>
                <Input
                  value={formData.document_name}
                  onChange={(e) =>
                    setFormData({ ...formData, document_name: e.target.value })
                  }
                  placeholder={DOCUMENT_TYPE_LABELS[formData.document_type]}
                />
              </div>
              <div className="space-y-2">
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={formData.expiry_date}
                  onChange={(e) =>
                    setFormData({ ...formData, expiry_date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) =>
                    setFormData({ ...formData, status: v as DocumentStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {DOCUMENT_STATUS_LABELS[status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Any notes about this document..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAdd} disabled={isSubmitting}>
                {isSubmitting ? "Adding..." : "Add Document"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Document list */}
      {documents.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-500">No documents yet</p>
          <p className="text-xs text-gray-400">
            Click &quot;Add Document&quot; to start tracking documents
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => {
            const expiryBadge = getExpiryBadge(doc.expiry_date);
            return (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-lg border p-4 transition-all duration-200 hover:border-gray-300 hover:shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                    {getDocumentIcon(doc.document_type as DocumentType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {doc.document_name ||
                          DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}
                      </span>
                      {getStatusIcon(doc.status as DocumentStatus)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>{DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType]}</span>
                      {doc.expiry_date && (
                        <>
                          <span>•</span>
                          <span>Expires {format(parseISO(doc.expiry_date), "MMM d, yyyy")}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={expiryBadge.variant}>{expiryBadge.text}</Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(doc)}
                    className="transition-all duration-200 hover:scale-[1.05]"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteDoc(doc)}
                    className="text-red-500 transition-all duration-200 hover:scale-[1.05] hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingDoc} onOpenChange={(open) => !open && setEditingDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Document</DialogTitle>
            <DialogDescription>Update document details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Document Type</Label>
              <Select
                value={formData.document_type}
                onValueChange={(v) =>
                  setFormData({ ...formData, document_type: v as DocumentType })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {DOCUMENT_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Document Name (optional)</Label>
              <Input
                value={formData.document_name}
                onChange={(e) =>
                  setFormData({ ...formData, document_name: e.target.value })
                }
                placeholder={DOCUMENT_TYPE_LABELS[formData.document_type]}
              />
            </div>
            <div className="space-y-2">
              <Label>Expiry Date</Label>
              <Input
                type="date"
                value={formData.expiry_date}
                onChange={(e) =>
                  setFormData({ ...formData, expiry_date: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) =>
                  setFormData({ ...formData, status: v as DocumentStatus })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {DOCUMENT_STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                placeholder="Any notes about this document..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditingDoc(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteDoc} onOpenChange={(open) => !open && setDeleteDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;
              {deleteDoc?.document_name ||
                (deleteDoc && DOCUMENT_TYPE_LABELS[deleteDoc.document_type as DocumentType])}
              &quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDoc(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
