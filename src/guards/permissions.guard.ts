import { PERMISSION_KEY } from "@/common/decorators/check-permission.decorator";
import { Permission } from "@/common/permissions/permission";
import {
  canChangeOrderStatus,
  canCreateOrder,
  canGetOrder,
} from "@/common/permissions/permissions-functions";
import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { OrderStatus } from "@prisma/client";
import { Request } from "express";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission = this.reflector.getAllAndOverride<Permission>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermission) return true;

    const request: Request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.role) {
      throw new ForbiddenException("User role not found");
    }
    const userRole = user.role;

    const checks: Record<Permission, (req: Request) => boolean> = {
      [Permission.CREATE_ORDER]: () => {
        return canCreateOrder(userRole);
      },
      [Permission.CHANGE_ORDER_STATUS]: (req) => {
        const { currentStatus, newStatus } = req.body as {
          currentStatus: OrderStatus;
          newStatus: OrderStatus;
        };
        if (!currentStatus || !newStatus) {
          throw new BadRequestException(
            "currentStatus and newStatus are required",
          );
        }
        return canChangeOrderStatus(userRole, currentStatus, newStatus);
      },
      [Permission.GET_ORDERS]: (req) => {
        const status = req.query.status as OrderStatus | undefined;
        if (!status) return false;
        return canGetOrder(userRole, status);
      },
      [Permission.DELETE_ORDER]: () => true,
    };

    const isPossible = checks[requiredPermission](request);

    if (!isPossible) {
      throw new ForbiddenException("Action not allowed");
    }

    return true;
  }
}
