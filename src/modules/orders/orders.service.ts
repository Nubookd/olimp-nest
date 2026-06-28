import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { ICreateOrder, ICreateOrderResponse } from "./dto/create-order.dto";
import { PrismaService } from "../../../prisma/prisma.service";
import { Prisma, UserRole } from "@prisma/client";
import { IId } from "@/common/schemas/id.schema";
import { IGetOrders, IGetOrdersResponse } from "./dto/get-orders.dto";
import { IGetOrderResponse } from "./dto/get-order.dto";

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}
  async createOrder(
    customerId: IId,
    order: ICreateOrder,
  ): Promise<ICreateOrderResponse> {
    try {
      const productIds = order.items.map((item) => item.productId);
      const catalogProducts = await this.prisma.catalog.findMany({
        where: { id: { in: productIds } },
      });
      let totalCost = 0;
      if (catalogProducts.length === 0) {
        throw new BadRequestException("Catalog not found");
      }
      const itemsToCreate = order.items.map((item) => {
        const product = catalogProducts.find((p) => p.id === item.productId);
        if (!product) {
          throw new BadRequestException(
            `Product id ${item.productId} is not found`,
          );
        }

        const itemTotal = product.price * item.quantity;
        totalCost += itemTotal;

        return {
          productId: item.productId,
          name: product.name,
          class: product.class,
          stamp: product.stamp,
          price: product.price,
          quantity: item.quantity,
          total: itemTotal,
        };
      });
      const createdOrder = await this.prisma.order.create({
        data: {
          customerId,
          items: { create: itemsToCreate },
          deliveryAddress: order.deliveryAddress,
          deliveryLat: order.deliveryLat,
          deliveryLon: order.deliveryLon,
          term: order.term,
          status: "PENDING",
          totalCost,
        },
        include: {
          items: true,
        },
      });
      return {
        id: createdOrder.id,
        customerId: createdOrder.customerId,
        items: createdOrder.items,
        totalCost: createdOrder.totalCost,
        status: createdOrder.status,
        term: createdOrder.term.toISOString(),
        deliveryAddress: createdOrder.deliveryAddress,
        createdAt: createdOrder.createdAt.toISOString(),
      };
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

  async getMeOrders(
    userId: IId,
    role: UserRole,
    query: IGetOrders,
  ): Promise<IGetOrdersResponse> {
    const { status, limit, offset } = query;
    const where: Prisma.OrderWhereInput = { status };
    if (role === UserRole.CUSTOMER) where.customerId = userId;
    if (role === UserRole.DISPATCHER) where.dispatcherId = userId;
    if (role === UserRole.COURIER) where.courierId = userId;
    if (role === UserRole.OPERATOR) where.operatorId = userId;

    const [total, data] = await this.prisma.$transaction([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        take: limit,
        skip: offset,
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return {
      data: data.map((order) => ({
        id: order.id,
        items: order.items.map((item) => ({
          name: item.name,
          class: item.class,
          stamp: item.stamp,
          price: item.price,
          quantity: item.quantity,
          total: item.total,
          productId: item.productId,
        })),
        totalCost: order.totalCost,
        status: order.status,
        deliveryAddress: order.deliveryAddress,
        courierId: order.courierId ?? undefined,
        dispatcherId: order.dispatcherId ?? undefined,
        operatorId: order.operatorId ?? undefined,
        approvedAt: order.approvedAt?.toISOString() ?? undefined,
        term: order.term.toISOString(),
        createdAt: order.createdAt.toISOString(),
      })),
      meta: { total, limit, offset },
    };
  }

  async getMeOrder(
    id: number,
    userId: IId,
    role: UserRole,
  ): Promise<IGetOrderResponse> {
    const where: Prisma.OrderWhereInput = { id };
    if (role === UserRole.CUSTOMER) where.customerId = userId;
    if (role === UserRole.DISPATCHER) where.dispatcherId = userId;
    if (role === UserRole.COURIER) where.courierId = userId;
    if (role === UserRole.OPERATOR) where.operatorId = userId;
    const order = await this.prisma.order.findFirst({
      where,
      include: {
        items: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Заказ с ID ${id} не найден`);
    }
    return order as unknown as IGetOrderResponse;
  }
}
