import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/auth.config";
import { authenticateCredentials } from "@/lib/auth/user-service";
import { loginSchema } from "@/lib/validation/auth";

export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsedCredentials = loginSchema.safeParse({
          email: credentials?.email,
          password: credentials?.password
        });

        if (!parsedCredentials.success) {
          return null;
        }

        try {
          return await authenticateCredentials(parsedCredentials.data);
        } catch {
          return null;
        }
      }
    })
  ]
});
