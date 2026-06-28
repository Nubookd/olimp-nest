// prisma/seed.ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserRole } from "@prisma/client";
import * as dotenv from "dotenv";
import { Pool } from "pg";
dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "prisma_olimp_PRISMA_DATABASE_URL is not defined in .env file",
  );
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ["query", "error", "warn"],
});

async function main() {
  console.log("Начинаем заполнение базы...");

  // Очищаем старые данные (опционально), чтобы не было дублей
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.catalog.deleteMany();
  await prisma.user.deleteMany();

  // Добавляем товары в каталог
  const products = await prisma.catalog.createMany({
    data: [
      { name: "Пицца Пепперони", class: "A", stamp: "Hot", price: 500 },
      { name: "Бургер Классик", class: "B", stamp: "New", price: 350 },
      { name: "Кока-кола 0.5", class: "C", stamp: "Cold", price: 100 },
    ],
  });
  const users = await prisma.user.createMany({
    data: [
      {
        login: "admin-post",
        email: "admin@admin.admin",
        password:
          "$2b$12$uhjHw1MbiJJ5h.WZe3Niv.BgFcOjYFbhJm346FsQfYZk0zadCmWQq",
        role: UserRole.ADMIN,
      },
      {
        login: "customer",
        email: "customer@customer.customer",
        password:
          "$2b$12$X8senc9aNwj/eFazKiS3UenQVAkoTNR4SkwIphuBcD/LJjknEIzNO",
        role: UserRole.CUSTOMER,
      },
      {
        login: "dispatcher",
        email: "dispatcher@dispatcher.dispatcher",
        password:
          "$2b$12$j1bTWpO.vTPGVoOst5sAdOFh0oaXGIexGrzpx/iAbB8.fA/BmSYwi",
        role: UserRole.DISPATCHER,
      },
      {
        login: "operator",
        email: "operator@operator.operator",
        password:
          "$2b$12$PKUK9JHCehyd8Js7HmRQYu7PXsVctXlVtnIjQ85XICv1cn.DmFd6O",
        role: UserRole.OPERATOR,
      },
      {
        login: "courier",
        email: "courier@courier.courier",
        password:
          "$2b$12$vb0amORLSwfW2MthCHPuKOz/mb1UFCwErM50E51s4U8GFljujri36",
        role: UserRole.COURIER,
      },
      {
        login: "courier1",
        email: "courier1@courier1.courier1",
        password:
          "$2b$10$Amhpue55le/qw4kHaPHIkeCPs9/dVISjs09k9pfi//lgGjeRB5y9q",
        role: UserRole.COURIER,
      },
      {
        login: "courier2",
        email: "courier2@courier2.courier2",
        password:
          "$2b$10$OG8lthb3UxDxlwqS.lEMS.LJkPuKaTpJgNHuEyP6rKt48A4ZjRCVK",
        role: UserRole.COURIER,
      },
    ],
  });

  console.log(`Заполнено: ${products.count} товаров.`);
  console.log(`Созданно: ${users.count} пользователей`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
