"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatUptime } from "@/lib/utils";
import { Server } from "lucide-react";

interface Instance {
  id: string;
  name: string;
  port: number;
  status: string;
  cpuUsage: number;
  memoryUsage: number;
  uptime: number;
  lastHeartbeat: string;
}

export function InstanceStatusGrid({ instances }: { instances: Instance[] }) {
  const statusVariant = (status: string) => {
    if (status === "HEALTHY") return "success" as const;
    if (status === "UNHEALTHY") return "warning" as const;
    return "destructive" as const;
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {instances.map((inst) => (
        <Card key={inst.id}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Server className="h-4 w-4" />
              {inst.name}
            </CardTitle>
            <Badge variant={statusVariant(inst.status)}>{inst.status}</Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Port</span>
              <span>{inst.port}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">CPU</span>
              <span>{inst.cpuUsage.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Memory</span>
              <span>{inst.memoryUsage.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Uptime</span>
              <span>{formatUptime(inst.uptime)}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
