import { getHealthStatus } from "@/services/health.service";
import { jsonSuccess } from "@/lib/api-response";

export async function GET() {
  const health = await getHealthStatus();
  return jsonSuccess(health);
}
