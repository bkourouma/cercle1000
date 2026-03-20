export async function getRecentAdminActivity() {
  const { db } = await import("@/lib/db");

  const recentNotifications = await db.notification.findMany({
    where: {
      type: {
        startsWith: "admin_"
      }
    },
    orderBy: [{ createdAt: "desc" }],
    take: 6
  });

  return recentNotifications.map((item) => item.payloadSummary);
}
