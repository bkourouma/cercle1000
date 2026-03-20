import { sendEmailVerificationNotification } from "@/lib/notifications/service";

export async function sendEmailVerification(userId: string, email: string, verificationUrl: string) {
  return sendEmailVerificationNotification(userId, email, verificationUrl);
}
