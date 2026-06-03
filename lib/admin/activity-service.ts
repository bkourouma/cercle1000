export async function getRecentAdminActivity() {
  const { db } = await import("@/lib/db");

  const recentNotifications = await db.notification.findMany({
    where: {
      type: {
        startsWith: "admin_"
      }
    },
    select: {
      id: true,
      payloadSummary: true
    },
    orderBy: [{ createdAt: "desc" }],
    take: 6
  });

  return recentNotifications.map((item) => ({
    id: item.id,
    payloadSummary: item.payloadSummary
  }));
}
