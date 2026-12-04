import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { getDb, users, accounts, sessions, verificationTokens } from "@/db";
import { eq } from "drizzle-orm";
import {
  MAGIC_LINK_MAX_AGE_SECONDS,
  sendMagicLinkVerificationRequest,
} from "@/lib/email/magic-link";
import { SITE_NAME } from "@/lib/site";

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
const secureCookies =
  process.env.NODE_ENV === "production" ||
  Boolean(process.env.AUTH_URL?.startsWith("https://"));

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...(hasDatabase
    ? {
        adapter: DrizzleAdapter(getDb(), {
          usersTable: users,
          accountsTable: accounts,
          sessionsTable: sessions,
          verificationTokensTable: verificationTokens,
        }),
        session: {
          strategy: "database" as const,
          maxAge: 60 * 60 * 24 * 14, // 14 days
          updateAge: 60 * 60 * 24,
        },
      }
    : {
        session: {
          strategy: "jwt" as const,
          maxAge: 60 * 60 * 24 * 14,
        },
      }),
  providers: [
    Resend({
      apiKey: process.env.AUTH_RESEND_KEY || process.env.RESEND_API_KEY,
      from:
        process.env.EMAIL_FROM ||
        process.env.AUTH_EMAIL_FROM ||
        `${SITE_NAME} <onboarding@resend.dev>`,
      maxAge: MAGIC_LINK_MAX_AGE_SECONDS,
      sendVerificationRequest: sendMagicLinkVerificationRequest,
    }),
  ],
  pages: {
    signIn: "/login",
    verifyRequest: "/login?verify=1",
  },
  useSecureCookies: secureCookies,
  cookies: {
    sessionToken: {
      name: secureCookies
        ? "__Secure-authjs.session-token"
        : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: secureCookies,
      },
    },
    callbackUrl: {
      name: secureCookies
        ? "__Secure-authjs.callback-url"
        : "authjs.callback-url",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: secureCookies,
      },
    },
    csrfToken: {
      name: secureCookies
        ? "__Host-authjs.csrf-token"
        : "authjs.csrf-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: secureCookies,
      },
    },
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
