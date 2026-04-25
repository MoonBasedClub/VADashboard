import { describe, expect, it } from "vitest";

import { CheckoutSchema, LeadStatusUpdateSchema, ProvisionPhoneSchema } from "@/lib/validation/routes";

describe("route validation schemas", () => {
  it("accepts supported plan codes", () => {
    expect(CheckoutSchema.parse({ planCode: "base" }).planCode).toBe("base");
    expect(CheckoutSchema.parse({ planCode: "pro" }).planCode).toBe("pro");
  });

  it("validates area code format", () => {
    expect(ProvisionPhoneSchema.parse({ retellAgentId: "agent_123", areaCode: "212" }).areaCode).toBe("212");
    expect(() => ProvisionPhoneSchema.parse({ retellAgentId: "agent_123", areaCode: "21" })).toThrow();
  });

  it("validates lead statuses", () => {
    expect(LeadStatusUpdateSchema.parse({ status: "won" }).status).toBe("won");
    expect(() => LeadStatusUpdateSchema.parse({ status: "booked" })).toThrow();
  });
});
