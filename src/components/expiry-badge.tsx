import { Badge } from "@/components/ui/badge";
import { differenceInDays, parseISO, format } from "date-fns";

interface ExpiryBadgeProps {
  expiryDate: string | null;
  showDate?: boolean;
}

export function ExpiryBadge({ expiryDate, showDate = true }: ExpiryBadgeProps) {
  if (!expiryDate) {
    return <Badge variant="secondary">Not set</Badge>;
  }

  const today = new Date();
  const expiry = parseISO(expiryDate);
  const daysUntil = differenceInDays(expiry, today);

  let variant: "destructive" | "default" | "secondary" | "outline" = "secondary";
  let label = "";

  if (daysUntil < 0) {
    variant = "destructive";
    label = "Expired";
  } else if (daysUntil <= 10) {
    variant = "destructive";
    label = `${daysUntil}d`;
  } else if (daysUntil <= 30) {
    variant = "default";
    label = `${daysUntil}d`;
  } else if (daysUntil <= 90) {
    variant = "outline";
    label = `${daysUntil}d`;
  } else {
    variant = "secondary";
    label = `${daysUntil}d`;
  }

  if (showDate) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">{format(expiry, "MMM d, yyyy")}</span>
        <Badge variant={variant}>{label}</Badge>
      </div>
    );
  }

  return <Badge variant={variant}>{label}</Badge>;
}
