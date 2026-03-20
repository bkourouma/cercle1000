import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listTransactions } from "@/lib/billing/transaction-service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    return jsonResponse({ items: await listTransactions(session.user!.id) });
  });
}
