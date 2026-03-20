import { revalidatePath } from "next/cache";

import {
  EventDetail,
  EventStatusTimeline,
  RegistrationPanel,
  ReplayAccessCard
} from "@/components/member/events";
import { requireSession } from "@/lib/auth/server-auth";
import { getEventDetailForUser } from "@/lib/events/event-detail-service";
import { registerForEvent } from "@/lib/events/registration-service";

type EventDetailPageProps = {
  params: Promise<{
    eventSlug: string;
  }>;
};

export default async function MemberEventDetailPage(props: EventDetailPageProps) {
  const session = await requireSession("member_free");
  const { eventSlug } = await props.params;
  const item = await getEventDetailForUser(eventSlug, session.user!.id);

  async function registerAction() {
    "use server";

    const session = await requireSession("member_free");
    await registerForEvent(session.user!.id, item.id);
    revalidatePath("/evenements-membre");
    revalidatePath(`/evenements-membre/${eventSlug}`);
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
  }

  return (
    <div className="content-stack">
      <EventDetail item={item} />

      <div className="two-column">
        <RegistrationPanel
          action={registerAction}
          canRegister={item.canRegister}
          eligible={item.eligible}
          registrationStatus={item.registrationStatus}
          remainingSeats={item.remainingSeats}
        />
        <EventStatusTimeline
          registrationStatus={item.registrationStatus}
          replayPublishedAt={item.replayPublishedAt}
          waitlistPosition={item.waitlistPosition}
        />
      </div>

      <ReplayAccessCard replayAvailable={item.replayAvailable} replayUrl={item.replayUrl} />
    </div>
  );
}
