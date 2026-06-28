import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { JwtAuthGuard } from "@/guards/jwt-auth.guard";
import { CreateOrderDto, CreateOrderResponseDto } from "./dto/create-order.dto";
import { Request } from "express";
import { GetOrdersDto, GetOrdersResponseDto } from "./dto/get-orders.dto";
import { CheckPermission } from "@/common/decorators/check-permission.decorator";
import { PermissionsGuard } from "@/guards/permissions.guard";
import { Permission } from "@/common/permissions/permission";
import { ZodSerializerDto } from "nestjs-zod";
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger";
import { GetOrderResponseDto } from "./dto/get-order.dto";

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiOkResponse({ type: GetOrdersResponseDto })
  @ZodSerializerDto(GetOrdersResponseDto)
  @CheckPermission(Permission.GET_ORDERS)
  @Get()
  async getOrders(
    @Req() req: Request,
    @Query() query: GetOrdersDto,
  ): Promise<GetOrdersResponseDto> {
    const { sub, role } = req.user;
    if (!role) {
      throw new BadRequestException("Role is invalid");
    }
    return this.ordersService.getMeOrders(sub, role, query);
  }

  @ApiOkResponse({ type: GetOrderResponseDto })
  @ZodSerializerDto(GetOrderResponseDto)
  @CheckPermission(Permission.GET_ORDERS)
  @Get(":id")
  async getOrder(
    @Param("id", ParseIntPipe) id: number,
    @Req()
    req: Request,
  ): Promise<GetOrderResponseDto> {
    const { sub, role } = req.user;
    if (!role) {
      throw new BadRequestException("Role is invalid");
    }
    return this.ordersService.getMeOrder(id, sub, role);
  }
  @ApiCreatedResponse({ type: CreateOrderResponseDto })
  @ZodSerializerDto(CreateOrderResponseDto)
  @CheckPermission(Permission.CREATE_ORDER)
  @Post("create")
  async createOrder(
    @Body() order: CreateOrderDto,
    @Req() req: Request,
  ): Promise<CreateOrderResponseDto> {
    return this.ordersService.createOrder(req.user.sub, order);
  }
}
