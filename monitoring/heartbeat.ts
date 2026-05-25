/**
 * Server heartbeat system - runs on each app instance
 * Periodically updates metrics and health status in the database
 */

import { collectSystemMetrics } from "@/services/metrics.service";
import { checkPeerInstances } from "@/services/health.service";
import { logServerStatus } from "@/services/logging.service";
import { getInstanceName } from "@/lib/auth";

let heartbeatInterval: NodeJS.Timeout | null = null;

export function startHeartbeat() {
  if (heartbeatInterval) return;

  const intervalMs = parseInt(
    process.env.HEARTBEAT_INTERVAL_MS || "10000",
    10
  );

  const tick = async () => {
    try {
      await collectSystemMetrics();
      await checkPeerInstances();
    } catch (error) {
      console.error(`[${getInstanceName()}] Heartbeat error:`, error);
    }
  };

  tick();
  logServerStatus(`Heartbeat started on ${getInstanceName()}`).catch(() => {});

  heartbeatInterval = setInterval(tick, intervalMs);
  console.log(
    `[${getInstanceName()}] Heartbeat running every ${intervalMs}ms`
  );
}

export function stopHeartbeat() {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
}

// Started via instrumentation.ts register() hook
