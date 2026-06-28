import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthRegisterDto, IAuthRegisterResponse } from "./dto/register.dto";
import * as bcrypt from "bcrypt";
import { TokenPayload } from "./interfaces/token-payload.interface";
import { JwtService } from "@nestjs/jwt";
import { IAuthLogin, IAuthLoginResponse } from "./dto/login.dto";
import { JwtPayload } from "./interfaces/jwt-payload.interface";
import { PrismaService } from "../../../prisma/prisma.service";
import Redis from "ioredis";

interface IAuthInternalResponse
  extends IAuthRegisterResponse, IAuthLoginResponse {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject("ACCESS_JWT") private accessJwtService: JwtService,
    @Inject("REFRESH_JWT") private refreshJwtService: JwtService,
    @Inject("REDIS_CLIENT") private redis: Redis,
  ) {}
  async register(data: AuthRegisterDto): Promise<IAuthInternalResponse> {
    const { login, email, password } = data;

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ login }, { email }],
      },
    });
    if (existingUser) {
      throw new ConflictException("Пользователь уже существует");
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const hashPassword = await bcrypt.hash(password, saltRounds);
    const newUser = await this.prisma.user.create({
      data: {
        login,
        email,
        password: hashPassword,
      },
      select: {
        id: true,
        login: true,
        email: true,
        role: true,
      },
    });
    const tokens = await this.getTokens({
      sub: newUser.id,
      login: newUser.login,
      role: newUser.role,
    });
    return {
      user: {
        id: newUser.id,
        login: newUser.login,
        email: newUser.email,
        role: newUser.role,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(data: IAuthLogin): Promise<IAuthInternalResponse> {
    const { login, password } = data;
    const existingUser = await this.prisma.user.findUnique({
      where: { login },
    });
    if (!existingUser) {
      throw new UnauthorizedException("Invalid data");
    }

    const isValidPassword = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException("Invalid data");
    }

    const tokens = await this.getTokens({
      sub: existingUser.id,
      login: existingUser.login,
      role: existingUser.role,
    });
    return {
      user: {
        id: existingUser.id,
        login: existingUser.login,
        email: existingUser.email,
        role: existingUser.role,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async logout(accessToken?: string, refreshToken?: string) {
    if (accessToken) {
      const payload: { exp: number } | null =
        this.accessJwtService.decode(accessToken);
      if (payload && typeof payload === "object" && "exp" in payload) {
        const ttl = payload.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
          await this.redis.set(`blacklist:${accessToken}`, "true", "EX", ttl);
        }
      }
    }
    if (refreshToken) {
      await this.prisma.refreshToken
        .delete({
          where: { token: refreshToken },
        })
        .catch(() => {});
    }

    return { message: "Logged out successfully" };
  }

  async getTokens(data: TokenPayload) {
    const accessToken = this.generateAccessToken({ ...data, type: "access" });
    const refreshToken = this.generateRefreshToken({
      ...data,
      type: "refresh",
    });

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: data.sub,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 дней
      },
    });
    return { accessToken, refreshToken };
  }

  generateAccessToken(data: TokenPayload): string {
    const payload = {
      sub: data.sub,
      login: data.login,
      role: data.role || "user",
      type: "access",
    };
    return this.accessJwtService.sign(payload, { expiresIn: "15m" });
  }

  generateRefreshToken(data: TokenPayload): string {
    const payload = {
      sub: data.sub,
      type: "refresh",
    };
    return this.refreshJwtService.sign(payload, { expiresIn: "7d" });
  }

  verifyAccessToken(token: string): TokenPayload {
    try {
      const payload: TokenPayload = this.accessJwtService.verify(token);

      if (payload.type !== "access") {
        throw new UnauthorizedException("Invalid token type");
      }

      return payload;
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === "TokenExpiredError") {
          throw new UnauthorizedException("Token has expired");
        }
      }
      throw new UnauthorizedException("Token invalid");
    }
  }

  async verifyRefreshToken(token: string): Promise<TokenPayload> {
    try {
      const payload: JwtPayload =
        await this.refreshJwtService.verifyAsync(token);
      if (payload.type !== "refresh") {
        throw new UnauthorizedException("Invalid token type");
      }
      const existingToken = await this.prisma.refreshToken.findUnique({
        where: { token },
      });
      if (!existingToken) {
        throw new UnauthorizedException("Token is not found");
      }
      if (existingToken.expiresAt < new Date()) {
        throw new UnauthorizedException("Token expired");
      }
      if (existingToken.userId !== payload.sub) {
        throw new UnauthorizedException("Token user mismatch");
      }
      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  async refreshTokens(refreshToken: string) {
    const payload = await this.verifyRefreshToken(refreshToken);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    await this.prisma.refreshToken.delete({
      where: { token: refreshToken },
    });

    return await this.getTokens({
      sub: user.id,
      login: user.login,
      role: user.role,
    });
  }
}
