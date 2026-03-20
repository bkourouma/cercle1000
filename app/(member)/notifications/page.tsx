import { NotificationPanel } from "@/components/member/dashboard/notification-panel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function NotificationsPage() {
  return (
    <>
      <Card variant="glass">
        <Badge variant="warning">Notifications</Badge>
        <h1>Votre centre d&apos;activité</h1>
        <p className="muted">Une page secondaire qui reste dans le design system, sans rendu orphelin.</p>
      </Card>
      <NotificationPanel />
    </>
  );
}
