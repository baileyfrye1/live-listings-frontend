import { z } from "zod";
import { AllListingsSchema } from "./listingSchemas";

export const UserSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  role: z.enum(["user", "agent", "admin"]),
});

export const AgentSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  get listings() {
    return z.nullable(AllListingsSchema);
  },
});

export const AllAgentsSchema = z.array(AgentSchema);

export const LoginResponseSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  role: z.string(),
});

export type AgentType = z.infer<typeof AgentSchema>;
export type AllAgentsType = z.infer<typeof AllAgentsSchema>;
export type UserType = z.infer<typeof UserSchema>;
export type LoginResponseType = z.infer<typeof LoginResponseSchema>;
