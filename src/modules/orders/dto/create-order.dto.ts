import { OrderItemSchema, OrderSchema } from "@/common/schemas/order.schema";
import { createZodDto } from "nestjs-zod";
import z from "zod";

export const CreateOrderItemSchema = OrderItemSchema.pick({
  productId: true,
  quantity: true,
});

export const CreateOrderSchema = OrderSchema.pick({
  deliveryAddress: true,
  deliveryLat: true,
  deliveryLon: true,
  term: true,
}).extend({
  items: z.array(CreateOrderItemSchema).min(1, "Add at least one item"),
});
export type ICreateOrder = z.infer<typeof CreateOrderSchema>;
export class CreateOrderDto extends createZodDto(CreateOrderSchema) {}

export const CreateOrderItemResponseSchema = OrderItemSchema.omit({
  id: true,
  orderId: true,
});

export const CreateOrderResponseSchema = OrderSchema.pick({
  id: true,
  customerId: true,
  totalCost: true,
  status: true,
  term: true,
  deliveryAddress: true,
  createdAt: true,
}).extend({
  items: z.array(CreateOrderItemResponseSchema),
});
export type ICreateOrderResponse = z.infer<typeof CreateOrderResponseSchema>;
export class CreateOrderResponseDto extends createZodDto(
  CreateOrderResponseSchema,
) {}
