import { registerSchema, loginSchema } from "@/lib/validations";

describe("Validation Schemas", () => {
  describe("registerSchema", () => {
    it("accepts valid registration data", () => {
      const result = registerSchema.safeParse({
        name: "Test User",
        email: "test@example.com",
        password: "Password1",
      });
      expect(result.success).toBe(true);
    });

    it("rejects weak password", () => {
      const result = registerSchema.safeParse({
        name: "Test",
        email: "test@example.com",
        password: "weak",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email", () => {
      const result = registerSchema.safeParse({
        name: "Test",
        email: "not-an-email",
        password: "Password1",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("loginSchema", () => {
    it("accepts valid login", () => {
      const result = loginSchema.safeParse({
        email: "admin@ha-cloud.local",
        password: "Admin@123",
      });
      expect(result.success).toBe(true);
    });
  });
});
