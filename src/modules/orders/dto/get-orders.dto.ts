import { OrderSchema } from "@/common/schemas/order.schema";
import { OrderStatus } from "@prisma/client";
import z from "zod";
import { CreateOrderItemResponseSchema } from "./create-order.dto";
import { createZodDto } from "nestjs-zod";
import { PaginationSchema } from "@/common/schemas/pagination.dto";

export const GetOrdersSchema = z.object({
  status: z.nativeEnum(OrderStatus, {
    message: "Invalid status format",
  }),
  limit: z.coerce.number().min(1).max(100).default(10),
  offset: z.coerce.number().min(0).default(0),
});
export type IGetOrders = z.infer<typeof GetOrdersSchema>;
export class GetOrdersDto extends createZodDto(GetOrdersSchema) {}

export const OrderItemDetailSchema = OrderSchema.omit({
  customerId: true,
  deliveryLat: true,
  deliveryLon: true,
  items: true,
  updatedAt: true,
}).extend({
  items: z.array(CreateOrderItemResponseSchema),
});

export const GetOrdersResponseSchema = z.object({
  data: z.array(OrderItemDetailSchema),
  meta: PaginationSchema,
});

export type IGetOrdersResponse = z.infer<typeof GetOrdersResponseSchema>;
export class GetOrdersResponseDto extends createZodDto(
  GetOrdersResponseSchema,
) {}
