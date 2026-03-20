import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/connexion"
  },
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = "role" in user ? String(user.role) : "member_free";
        token.status = "status" in user ? String(user.status) : "pending_verification";
        token.name = user.name ?? null;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.name = typeof token.name === "string" ? token.name : session.user.name;
        session.user.role = typeof token.role === "string" ? token.role : "member_free";
        session.user.status =
          typeof token.status === "string" ? token.status : "pending_verification";
      }

      return session;
    }
  }
} satisfies Omit<NextAuthConfig, "providers">;
