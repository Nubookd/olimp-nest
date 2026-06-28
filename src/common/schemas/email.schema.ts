import { z } from "zod";

export const emailSchema = z
  .email("Invalid email format")
  .min(1, "Email is required")
  .max(255, "Email is too long")
  .toLowerCase()
  .trim();
export type IEmail = z.infer<typeof emailSchema>;
