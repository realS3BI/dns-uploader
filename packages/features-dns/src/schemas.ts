import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1)
});

export const providerConnectionSchema = z.object({
  projectId: z.string().min(1),
  provider: z.literal("hetzner"),
  label: z.string().min(1),
  token: z.string().min(1)
});

export const zoneSchema = z.object({
  name: z.string().min(1),
  ttl: z.number().int().positive().optional()
});

export const recordSchema = z.object({
  zoneId: z.string().min(1),
  type: z.string().min(1),
  name: z.string().min(1),
  value: z.string().min(1),
  ttl: z.number().int().positive().optional()
});
