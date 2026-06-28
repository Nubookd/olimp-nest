import { canCreateOrder } from "@/common/permissions/permissions-functions";
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { Request } from "express";
import { Observable } from "rxjs";

export class CreateOrderGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const { role } = request.user;
    if (!role) {
      throw new ForbiddenException("Not enough data to the status (role)");
    }
    return canCreateOrder(role);
  }
}
