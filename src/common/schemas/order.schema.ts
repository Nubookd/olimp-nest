import { OrderStatus } from "@prisma/client";
import z from "zod";
import { IdSchema } from "./id.schema";

export const ProductSchema = z.object({
  id: IdSchema,
  name: z.string(),
  class: z.string(),
  stamp: z.string(),
  price: z.number().int().positive(),
});
export type IProduct = z.infer<typeof ProductSchema>;

export const OrderItemSchema = z.object({
  id: IdSchema,
  orderId: IdSchema,
  productId: IdSchema,
  name: z.string(),
  class: z.string(),
  stamp: z.string(),
  price: z.number(),
  quantity: z.number().int().positive().default(1),
  total: z.number().nonnegative(),
});
export type IOrderItem = z.infer<typeof OrderItemSchema>;

export const OrderSchema = z.object({
  id: IdSchema,
  customerId: z.number().int().positive(),
  items: z.array(OrderItemSchema),
  totalCost: z.number().nonnegative(),
  status: z.nativeEnum(OrderStatus),
  deliveryAddress: z.string(),
  deliveryLat: z.number().min(-90).max(90),
  deliveryLon: z.number().min(-180).max(180),
  courierId: z.number().int().positive().optional(),
  dispatcherId: z.number().int().positive().optional(),
  operatorId: z.number().int().positive().optional(),
  term: z.string().datetime(),
  approvedAt: z.string().datetime().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type IOrder = z.infer<typeof OrderSchema>;
