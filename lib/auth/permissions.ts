export type AppRole =
  | "visitor"
  | "subscriber"
  | "candidate"
  | "member_free"
  | "member_premium"
  | "admin"
  | "ambassador";

const roleRank: Record<AppRole, number> = {
  visitor: 0,
  subscriber: 0,
  candidate: 0,
  member_free: 1,
  member_premium: 2,
  ambassador: 2,
  admin: 3
};

export function hasMinimumRole(currentRole: AppRole, requiredRole: AppRole) {
  return roleRank[currentRole] >= roleRank[requiredRole];
}

export function canAccessPremium(role: AppRole, hasActiveEntitlement = false) {
  return role === "admin" || role === "member_premium" || hasActiveEntitlement;
}

export function canManageAdmin(role: AppRole) {
  return role === "admin";
}

export function canRegisterForEvent(role: AppRole) {
  return role !== "visitor";
}
