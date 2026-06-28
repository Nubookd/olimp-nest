import z from "zod";

export const IdSchema = z.number().int().positive();
export type IId = z.infer<typeof IdSchema>;
