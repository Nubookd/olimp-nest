import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";

export const GetCookie = createParamDecorator(
  (key: string, ctx: ExecutionContext) => {
    const request: Request = ctx.switchToHttp().getRequest();
    const cookie = request.cookies?.[key] as string | undefined;

    if (!cookie) {
      throw new UnauthorizedException(`${key} missing`);
    }

    return cookie;
  },
);
