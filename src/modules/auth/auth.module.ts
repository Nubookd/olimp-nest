import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtService } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { PrismaService } from "../../../prisma/prisma.service";

@Module({
  imports: [ConfigModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    PrismaService,
    {
      provide: "ACCESS_JWT",
      useFactory: (configService: ConfigService) =>
        new JwtService({
          secret: configService.get("ACCESS_SECRET"),
          signOptions: { expiresIn: "15m" },
        }),
      inject: [ConfigService],
    },
    {
      provide: "REFRESH_JWT",
      useFactory: (configService: ConfigService) =>
        new JwtService({
          secret: configService.get("REFRESH_SECRET"),
          signOptions: { expiresIn: "7d" },
        }),
      inject: [ConfigService],
    },
  ],
  exports: [AuthService],
})
export class AuthModule {}
