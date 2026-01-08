"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Users, AlertTriangle, FileText } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Documents", href: "/documents/expiring", icon: FileText },
  { name: "Expiring", href: "/expiring", icon: AlertTriangle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col bg-rda-burgundy">
      <div className="flex h-16 items-center px-6 border-b border-rda-brown/30">
        <div className="flex items-center gap-3">
          {/* RDA Logo placeholder - geometric R+D+A */}
          <div className="flex h-9 w-9 items-center justify-center rounded bg-rda-offwhite">
            <span className="text-lg font-black text-rda-burgundy">R</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-rda-offwhite">RDA</h1>
            <p className="text-xs text-rda-tan">Client Tracker</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-rda-offwhite/15 text-rda-offwhite"
                  : "text-rda-tan hover:bg-rda-offwhite/10 hover:text-rda-offwhite"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 border-t border-rda-brown/30">
        <p className="text-xs text-rda-tan/70">Right Direction Advisory</p>
      </div>
    </div>
  );
}
