import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { loginSchema } from "@/common/schemas/login.schema";
import { passwordSchema } from "@/common/schemas/password.schema";
import { IdSchema } from "@/common/schemas/id.schema";
import { emailSchema } from "@/common/schemas/email.schema";
import { UserRole } from "@prisma/client";

export const AuthLoginSchema = z.object({
  login: loginSchema,
  password: passwordSchema,
});
export type IAuthLogin = z.infer<typeof AuthLoginSchema>;
export class AuthLoginDto extends createZodDto(AuthLoginSchema) {}

export const AuthLoginResponseSchema = z.object({
  user: z.object({
    id: IdSchema,
    login: loginSchema,
    email: emailSchema,
    role: z.nativeEnum(UserRole),
  }),
});
export type IAuthLoginResponse = z.infer<typeof AuthLoginResponseSchema>;
export class AuthLoginResponseDto extends createZodDto(
  AuthLoginResponseSchema,
) {}
