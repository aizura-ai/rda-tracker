import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Clock, AlertTriangle } from "lucide-react";

interface StatsProps {
  totalClients: number;
  followUpsDue: number;
  expiringSoon: number;
}

export function DashboardStats({ totalClients, followUpsDue, expiringSoon }: StatsProps) {
  const stats = [
    {
      name: "Total Clients",
      value: totalClients,
      icon: Users,
      color: "text-rda-burgundy",
      bgColor: "bg-rda-burgundy/10",
    },
    {
      name: "Follow-ups Due",
      value: followUpsDue,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
    },
    {
      name: "Expiring Soon",
      value: expiringSoon,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.name}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-rda-brown">
              {stat.name}
            </CardTitle>
            <div className={`rounded-full p-2 ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
