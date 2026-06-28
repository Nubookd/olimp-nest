import z from "zod";
import { OrderSchema } from "@/common/schemas/order.schema";
import { createZodDto } from "nestjs-zod";
import { IdSchema } from "@/common/schemas";

export const GetOrderSchema = z.object({
  id: IdSchema,
});

export type IGetOrder = z.infer<typeof GetOrderSchema>;
export class GetOrderDto extends createZodDto(GetOrderSchema) {}

export type IGetOrderResponse = z.infer<typeof OrderSchema>;
export class GetOrderResponseDto extends createZodDto(OrderSchema) {}
