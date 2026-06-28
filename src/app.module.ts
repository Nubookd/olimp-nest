import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./modules/auth/auth.module";
import Redis from "ioredis";
import { OrdersModule } from "./modules/orders/orders.module";
import { CatalogModule } from "./modules/catalog/catalog.module";

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    AuthModule,
    OrdersModule,
    CatalogModule,
  ],
  providers: [
    {
      provide: "REDIS_CLIENT",
      useValue: new Redis({ host: "localhost", port: 6379 }),
    },
  ],
  exports: ["REDIS_CLIENT"],
})
export class AppModule {}
