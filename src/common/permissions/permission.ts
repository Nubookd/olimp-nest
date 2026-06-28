import { OrderStatus, UserRole } from "@prisma/client";

export const ORDER_STATUS_RULES: Record<UserRole, OrderStatus[]> = {
  [UserRole.CUSTOMER]: ["PENDING", "CANCELLED"],
  [UserRole.ADMIN]: ["PENDING", "AGREED", "SHIPPED", "DELIVERED", "CANCELLED"],
  [UserRole.OPERATOR]: ["SHIPPED"],
  [UserRole.DISPATCHER]: ["PENDING", "AGREED", "CANCELLED"],
  [UserRole.COURIER]: ["DELIVERED"],
};

export const ORDER_STATUS_CAN_VISIBLE = {
  CUSTOMER: ["PENDING", "AGREED", "SHIPPED", "DELIVERED", "CANCELLED"],
  ADMIN: ["PENDING", "AGREED", "SHIPPED", "DELIVERED", "CANCELLED"],
  OPERATOR: ["AGREED", "SHIPPED"],
  DISPATCHER: ["PENDING", "AGREED", "SHIPPED", "DELIVERED", "CANCELLED"],
  COURIER: ["AGREED", "SHIPPED", "DELIVERED"],
};

export const ORDER_CAN_CREATE = {
  CUSTOMER: true,
  ADMIN: true,
  OPERATOR: false,
  DISPATCHER: true,
  COURIER: false,
};

export const STATUS_CAN_TRANSITION: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["AGREED", "CANCELLED"],
  AGREED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export enum Permission {
  CREATE_ORDER = "create_order",
  GET_ORDERS = "get_orders",
  CHANGE_ORDER_STATUS = "change_order_status",
  DELETE_ORDER = "delete_order",
}

// export const ROLE_DEFAULT_STATUS: Record<string, OrderStatus> = {
//   CUSTOMER: "PENDING",
//   ADMIN: "PENDING",
//   OPERATOR: "AGREED",
//   DISPATCHER: "PENDING",
//   COURIER: "SHIPPED",
// };
