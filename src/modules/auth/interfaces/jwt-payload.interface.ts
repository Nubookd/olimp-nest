import { TokenPayload } from "./token-payload.interface";

export interface JwtPayload extends TokenPayload {
  iat: number;
  exp: number;
}
