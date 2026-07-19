import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import { prisma } from './prisma';
import { verifyPassword } from './password';
import { consumeOtpSessionToken } from './otp';
import { env } from '@/config/env';

// Extend NextAuth types
declare module 'next-auth' {
  interface User {
    type?: string;
    role?: string;
    preferredLang?: string;
    phone?: string;
    mustChangePassword?: boolean;
  }

  interface Session {
    user: {
      id: string;
      type: string;
      role?: string;
      preferredLang?: string;
      phone?: string;
      name?: string;
      email?: string;
      mustChangePassword?: boolean;
    };
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: env.googleClientId,
      clientSecret: env.googleClientSecret,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
        };
      },
    }),
    Credentials({
      name: 'credentials',
      credentials: {
        identifier: { label: 'Email or Phone', type: 'text' },
        password: { label: 'Password', type: 'password' },
        userType: { label: 'User Type', type: 'text' },
        otpToken: { label: 'OTP Token', type: 'text' },
      },
      async authorize(credentials) {
        const userType = (credentials?.userType as string) || 'B2C';

        // OTP login path: exchange a verified OTP-session token for a session.
        // No password required — the token proves prior OTP verification.
        if (credentials?.otpToken) {
          try {
            const userId = await consumeOtpSessionToken(credentials.otpToken as string);
            if (!userId) return null;

            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) return null;

            return {
              id: user.id,
              name: user.name ?? undefined,
              email: user.email ?? undefined,
              phone: user.phone ?? undefined,
              type: user.type,
              preferredLang: user.preferredLang,
              mustChangePassword: user.mustChangePassword,
            };
          } catch (error) {
            console.error('OTP auth error:', error);
            return null;
          }
        }

        if (!credentials?.identifier || !credentials?.password) {
          return null;
        }

        const identifier = credentials.identifier as string;
        const password = credentials.password as string;

        try {
          if (userType === 'ADMIN') {
            const admin = await prisma.adminStaff.findFirst({
              where: {
                OR: [{ email: identifier }],
                active: true,
              },
            });

            if (!admin) return null;

            const isValid = await verifyPassword(password, admin.passwordHash);
            if (!isValid) return null;

            return {
              id: admin.id,
              name: admin.name,
              email: admin.email,
              type: 'ADMIN',
              role: admin.role,
            };
          }

          const user = await prisma.user.findFirst({
            where: {
              OR: [{ email: identifier }, { phone: identifier }],
            },
          });

          if (!user || !user.passwordHash) return null;

          if (userType === 'B2B' && user.type !== 'B2B') return null;

          const isValid = await verifyPassword(password, user.passwordHash);
          if (!isValid) return null;

          return {
            id: user.id,
            name: user.name ?? undefined,
            email: user.email ?? undefined,
            phone: user.phone ?? undefined,
            type: user.type,
            preferredLang: user.preferredLang,
            mustChangePassword: user.mustChangePassword,
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== 'google') return true;

      if (!user.email) return false;

      try {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        if (existingUser) {
          user.id = existingUser.id;
          return true;
        }

        const newUser = await prisma.user.create({
          data: {
            type: 'B2C',
            name: user.name,
            email: user.email,
            preferredLang: 'EN',
          },
        });

        user.id = newUser.id;
        return true;
      } catch (error) {
        console.error('Google sign-in error:', error);
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.type = user.type;
        token.role = user.role;
        token.preferredLang = user.preferredLang;
        token.mustChangePassword = user.mustChangePassword;
      }

      if (account?.provider === 'google' && token.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: token.email },
          });

          if (dbUser) {
            token.id = dbUser.id;
            token.type = dbUser.type;
            token.preferredLang = dbUser.preferredLang;
          }
        } catch (error) {
          console.error('JWT callback error:', error);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.type = token.type as string;
        session.user.role = token.role as string;
        session.user.preferredLang = token.preferredLang as string;
        session.user.mustChangePassword = token.mustChangePassword as boolean;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: env.nextauthSecret,
});
