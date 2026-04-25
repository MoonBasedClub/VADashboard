import { LeadStatus } from "@prisma/client";
import { z } from "zod";

export const OnboardingStepSchema = z.object({
  step: z.number().int().min(1).max(5),
  payload: z.record(z.unknown())
});

export const ProvisionAgentSchema = z.object({
  templateVersion: z.string().min(1),
  dynamicVariables: z.record(z.unknown())
});

export const ProvisionPhoneSchema = z.object({
  retellAgentId: z.string().min(1),
  areaCode: z.string().regex(/^\d{3}$/).optional()
});

export const LeadStatusUpdateSchema = z.object({
  status: z.nativeEnum(LeadStatus),
  note: z.string().max(400).optional()
});

export const CheckoutSchema = z.object({
  planCode: z.enum(["base", "pro"])
});

export const AdminUpdateOrgSchema = z.object({
  name: z.string().min(1).max(120).optional()
});

export const AdminWebhookListQuerySchema = z.object({
  provider: z.string().min(1).optional(),
  status: z.enum(["received", "processed", "failed", "dead_letter"]).optional(),
  from: z
    .string()
    .datetime()
    .transform((value) => new Date(value))
    .optional(),
  to: z
    .string()
    .datetime()
    .transform((value) => new Date(value))
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20)
});
