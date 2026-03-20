import { CommunityNotificationList } from "@/components/member/community";
import { NotificationPanel } from "@/components/member/dashboard/notification-panel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { listUserNotifications } from "@/lib/notifications/service";

export default async function NotificationsPage() {
  const session = await requireSession("member_free");
  const items = await listUserNotifications(session.user!.id);
  const communityItems = items
    .filter((item) => item.type.startsWith("community_"))
    .map((item) => ({
      actionUrl: item.actionUrl,
      id: item.id,
      payloadSummary: item.payloadSummary,
      type: item.type
    }));

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="warning">Notifications</Badge>
        <h1>Votre centre d&apos;activite</h1>
        <p className="muted">
          Retrouvez les alertes de paiement, de formation, de parrainage, d&apos;evenements
          et les echanges communautaires qui meritent un retour rapide.
        </p>
      </Card>

      <NotificationPanel items={items} title="Toutes les notifications" />
      <CommunityNotificationList items={communityItems} />
    </div>
  );
}
