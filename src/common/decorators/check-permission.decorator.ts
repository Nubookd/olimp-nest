import { SetMetadata } from "@nestjs/common";
import { Permission } from "../permissions/permission";

export const PERMISSION_KEY = "permission";
export const CheckPermission = (permission: Permission) =>
  SetMetadata(PERMISSION_KEY, permission);
