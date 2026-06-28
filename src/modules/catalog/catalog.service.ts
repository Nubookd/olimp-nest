import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { PrismaService } from "../../../prisma";
import { Prisma } from "@prisma/client";

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}
  async getCatalog() {
    try {
      return await this.prisma.catalog.findMany();
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new BadRequestException("Order with this data already exists");
        }
        if (error.code === "P2003") {
          throw new BadRequestException("Customer (customerId) not found");
        }
      }
      throw new InternalServerErrorException("Failed to create order");
    }
  }
}
