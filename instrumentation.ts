export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startHeartbeat } = await import("./monitoring/heartbeat");
    startHeartbeat();
  }
}
