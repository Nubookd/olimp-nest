import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .min(8, "The minimum password length is 8 characters")
  .max(50, "The password is too long")
  .refine((val) => /[A-Z]/.test(val), {
    message: "There must be at least one capital letter",
  })
  .refine((val) => /[0-9]/.test(val), {
    message: "There must be at least one digit",
  })
  .refine((val) => /[^A-Za-z0-9]/.test(val), {
    message: "There must be at least one special symbol",
  });
export type IPassword = z.infer<typeof passwordSchema>;
