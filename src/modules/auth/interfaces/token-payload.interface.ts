import { UserRole } from "@prisma/client";

export interface TokenPayload {
  sub: number;
  login: string;
  email?: string;
  role?: UserRole;
  type?: "access" | "refresh";
}
