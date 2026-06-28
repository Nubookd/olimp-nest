import { canChangeOrderStatus } from "@/common/permissions/permissions-functions";
import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from "@nestjs/common";
import { OrderStatus } from "@prisma/client";
import { Request } from "express";

@Injectable()
export class ChangeOrderStatusGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    const { currentStatus, newStatus } = request.body as {
      currentStatus: OrderStatus | undefined;
      newStatus: OrderStatus | undefined;
    };
    const { role } = request.user;
    if (!role || !currentStatus || !newStatus) {
      throw new BadRequestException(
        "Not enough data to the status (role, currentStatus, newStatus)",
      );
    }
    const isPossible = canChangeOrderStatus(role, currentStatus, newStatus);
    if (!isPossible) {
      throw new BadRequestException("Status change is not passible");
    }
    return true;
  }
}
