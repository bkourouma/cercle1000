export async function getAdminMetrics() {
  const { db } = await import("@/lib/db");

  const [users, premiumMembers, revenues, averageProgress, courses, resources, offers, events] =
    await Promise.all([
      db.user.count(),
      db.user.count({
        where: {
          OR: [{ primaryRole: "member_premium" }, { entitlements: { some: { status: "active" } } }]
        }
      }),
      db.paymentTransaction.aggregate({
        _sum: { amount: true },
        where: { status: "confirmed" }
      }),
      db.lessonProgress.aggregate({
        _avg: { progressPercent: true }
      }),
      db.course.count(),
      db.resource.count(),
      db.offer.count(),
      db.event.count()
    ]);

  return {
    users,
    premiumMembers,
    revenues: `${Number(revenues._sum.amount ?? 0).toLocaleString("fr-FR")} XOF`,
    courseCompletionRate: `${Math.round(averageProgress._avg.progressPercent ?? 0)}%`,
    courses,
    resources,
    offers,
    events
  };
}
