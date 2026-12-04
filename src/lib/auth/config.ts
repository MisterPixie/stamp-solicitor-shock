import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { getDb, users, accounts, sessions, verificationTokens } from "@/db";
import { eq } from "drizzle-orm";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      role?: "buyer" | "partner";
    };
  }

  interface User {
    role?: "buyer" | "partner";
  }
}

const hasDatabase = Boolean(process.env.DATABASE_URL);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...(hasDatabase
    ? {
        adapter: DrizzleAdapter(getDb(), {
          usersTable: users,
          accountsTable: accounts,
          sessionsTable: sessions,
          verificationTokensTable: verificationTokens,
        }),
        session: { strategy: "database" as const },
      }
    : { session: { strategy: "jwt" as const } }),
  providers: [
    Resend({
      apiKey: process.env.AUTH_RESEND_KEY || process.env.RESEND_API_KEY,
      from:
        process.env.EMAIL_FROM ||
        process.env.AUTH_EMAIL_FROM ||
        "Stamp + Solicitor Shock <onboarding@resend.dev>",
    }),
  ],
  pages: {
    signIn: "/login",
    verifyRequest: "/login?verify=1",
  },
  callbacks: {
    async session({ session, user, token }) {
      if (session.user) {
        const id = user?.id ?? (token?.sub as string | undefined);
        if (id) session.user.id = id;
        if (hasDatabase && id) {
          const db = getDb();
          const [row] = await db
            .select({ role: users.role })
            .from(users)
            .where(eq(users.id, id))
            .limit(1);
          session.user.role = row?.role ?? "buyer";
        } else {
          session.user.role = "buyer";
        }
      }
      return session;
    },
  },
  trustHost: true,
});
