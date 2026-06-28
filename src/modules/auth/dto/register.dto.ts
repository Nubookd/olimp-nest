import { z } from "zod";
import { createZodDto } from "nestjs-zod";
import { loginSchema } from "@/common/schemas/login.schema";
import { emailSchema } from "@/common/schemas/email.schema";
import { passwordSchema } from "@/common/schemas/password.schema";
import { UserRole } from "@prisma/client";
import { IdSchema } from "@/common/schemas/id.schema";

export const AuthRegisterSchema = z.object({
  login: loginSchema,
  email: emailSchema,
  password: passwordSchema,
});

export class AuthRegisterDto extends createZodDto(AuthRegisterSchema) {}

export const AuthRegisterResponseSchema = z.object({
  user: z.object({
    id: IdSchema,
    login: loginSchema,
    email: emailSchema,
    role: z.nativeEnum(UserRole),
  }),
});
export type IAuthRegisterResponse = z.infer<typeof AuthRegisterResponseSchema>;
export class AuthRegisterResponseDto extends createZodDto(
  AuthRegisterResponseSchema,
) {}
