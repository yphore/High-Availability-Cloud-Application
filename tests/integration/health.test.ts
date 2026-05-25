/**
 * Integration test for health endpoint
 * Requires running app: npm run dev
 * Skip in CI without server: RUN_INTEGRATION=true npm test
 */

const RUN_INTEGRATION = process.env.RUN_INTEGRATION === "true";

(RUN_INTEGRATION ? describe : describe.skip)("Health API Integration", () => {
  it("GET /api/health returns healthy status", async () => {
    const baseUrl = process.env.TEST_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.status).toBe("healthy");
    expect(data.data.instance).toBeDefined();
  });
});
