"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export function AdminDashboardClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function refresh() {
    setLoading(true);
    router.refresh();
    setTimeout(() => setLoading(false), 500);
  }

  return (
    <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
      <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
      Refresh Metrics
    </Button>
  );
}
