// Existing references reused: App role hierarchy and current member/admin route structure.
export function getDefaultRouteForRole(role?: string | null) {
  return role === "admin" ? "/admin" : "/dashboard";
}

export function getUserInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "CD";
  const parts = source
    .replace(/@.*/, "")
    .split(/[\s._-]+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}
