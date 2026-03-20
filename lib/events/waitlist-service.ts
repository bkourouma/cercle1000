import { db } from "@/lib/db";

export async function getNextWaitlistPosition(eventId: string) {
  const aggregate = await db.eventRegistration.aggregate({
    _max: {
      waitlistPosition: true
    },
    where: {
      eventId,
      status: "waitlisted"
    }
  });

  return (aggregate._max.waitlistPosition ?? 0) + 1;
}

export async function resequenceWaitlist(eventId: string) {
  const waitlisted = await db.eventRegistration.findMany({
    where: {
      eventId,
      status: "waitlisted"
    },
    orderBy: [{ waitlistPosition: "asc" }, { createdAt: "asc" }]
  });

  await Promise.all(
    waitlisted.map((registration, index) =>
      db.eventRegistration.update({
        where: { id: registration.id },
        data: {
          waitlistPosition: index + 1
        }
      })
    )
  );

  return waitlisted.length;
}
