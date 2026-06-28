import { AuthService } from "@/modules/auth/auth.service";
import { TokenPayload } from "@/modules/auth/interfaces/token-payload.interface";
import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";
import Redis from "ioredis";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    @Inject("REDIS_CLIENT") private readonly redis: Redis,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = request.cookies?.["accessToken"] as string | undefined;
    if (!token) {
      throw new UnauthorizedException("Token not found");
    }
    const isRevoked = await this.redis.get(`blacklist:${token}`);
    if (isRevoked) {
      throw new UnauthorizedException(
        "Session is over (the token is canceled)",
      );
    }
    const payload = this.authService.verifyAccessToken(token);
    (request as Request & { user: TokenPayload }).user = payload;

    return true;
  }
}
