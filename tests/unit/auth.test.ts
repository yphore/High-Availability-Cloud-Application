import { signToken, verifyToken } from "@/lib/auth";
import { Role } from "@prisma/client";

describe("JWT Auth", () => {
  const payload = {
    userId: "user-123",
    email: "test@example.com",
    role: Role.USER,
    sessionId: "session-123",
  };

  it("signs and verifies a token", async () => {
    const token = await signToken(payload);
    expect(token).toBeTruthy();

    const verified = await verifyToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe(payload.userId);
    expect(verified?.email).toBe(payload.email);
  });

  it("returns null for invalid token", async () => {
    const verified = await verifyToken("invalid.token.here");
    expect(verified).toBeNull();
  });
});
