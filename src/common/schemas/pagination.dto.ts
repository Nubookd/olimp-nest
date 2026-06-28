import z from "zod";

export const PaginationSchema = z.object({
  total: z.number().describe("Total number of orders for this filter"),
  limit: z.number(),
  offset: z.number(),
});
