import z from "zod";
import { loginSchema } from "./login.schema";
import { emailSchema } from "./email.schema";
import { OrderSchema } from "./order.schema";
import { IdSchema } from "./id.schema";
import { UserRole } from "@prisma/client";

export const UserSchema = z.object({
  id: IdSchema,
  login: loginSchema,
  email: emailSchema,
  password: z.string(),
  role: z.nativeEnum(UserRole),
  customerOrders: z.array(OrderSchema).optional(),
  courierOrders: z.array(OrderSchema).optional(),
  dispatcherOrders: z.array(OrderSchema).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),

  // sessions
});

export type IUser = z.infer<typeof UserSchema>;
