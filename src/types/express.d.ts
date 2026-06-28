import { TokenPayload } from "@/modules/auth/interfaces/token-payload.interface";

declare global {
  namespace Express {
    interface Request {
      user: TokenPayload; // Расширяем стандартный интерфейс Request
    }
  }
}
