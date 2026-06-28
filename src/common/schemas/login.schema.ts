import { z } from "zod";

export const loginSchema = z
  .string()
  .min(1, "Login is required")
  .min(6, "The login is short")
  .max(30, "The max length login is 30 symbol");
export type ILogin = z.infer<typeof loginSchema>