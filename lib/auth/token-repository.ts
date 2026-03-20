import { db } from "@/lib/db";

export const tokenRepository = {
  async createEmailVerificationToken(input: {
    userId: string;
    identifier: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return db.verificationToken.create({
      data: input
    });
  },
  async createPasswordResetToken(input: {
    userId: string;
    identifier: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return db.passwordResetToken.create({
      data: input
    });
  },
  async consumeEmailVerificationToken(tokenHash: string) {
    const token = await db.verificationToken.findUnique({
      where: { tokenHash },
      include: { user: true }
    });

    if (!token || token.consumedAt || token.expiresAt < new Date()) {
      return null;
    }

    await db.verificationToken.update({
      where: { id: token.id },
      data: { consumedAt: new Date() }
    });

    return token;
  },
  async consumePasswordResetToken(tokenHash: string) {
    const token = await db.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true }
    });

    if (!token || token.consumedAt || token.expiresAt < new Date()) {
      return null;
    }

    await db.passwordResetToken.update({
      where: { id: token.id },
      data: { consumedAt: new Date() }
    });

    return token;
  }
};
