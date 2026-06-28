import { OrderStatus, UserRole } from "@prisma/client";
import {
  ORDER_CAN_CREATE,
  ORDER_STATUS_CAN_VISIBLE,
  ORDER_STATUS_RULES,
  STATUS_CAN_TRANSITION,
} from "./permission";

const canChangeToStatus = (role: UserRole, newStatus: OrderStatus): boolean => {
  return ORDER_STATUS_RULES[role]?.includes(newStatus) || false;
};

export const canChangeOrderStatus = (
  role: UserRole,
  currentStatus: OrderStatus,
  newStatus: OrderStatus,
): boolean => {
  if (!canChangeToStatus(role, newStatus)) {
    return false;
  }

  const allowedTransitions = STATUS_CAN_TRANSITION[currentStatus];
  return allowedTransitions.includes(newStatus);
};

export const canCreateOrder = (role: UserRole): boolean => {
  return ORDER_CAN_CREATE[role];
};

export const canGetOrder = (role: UserRole, status: OrderStatus): boolean => {
  const allowedStatuses = ORDER_STATUS_CAN_VISIBLE[role];
  return allowedStatuses?.includes(status) ?? false;
};
