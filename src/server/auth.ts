import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";
import { db, local } from "./db";
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(db, { provider: "postgresql" }),
  databaseHooks: {
    session: {
      create: {
        async before(session) {
          const account = await db.user.findUnique({
            where: { id: session.userId },
            select: { suspended: true },
          });
          if (!account || account.suspended) return false;
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  rateLimit: { enabled: true, window: 60, max: 80 },
  plugins: [
    emailOTP({
      sendVerificationOnSignUp: true,
      overrideDefaultEmailVerification: true,
      storeOTP: "hashed",
      expiresIn: 300,
      async sendVerificationOTP({ email, otp, type }) {
        if (local) {
          console.info("[OTP lokal]", type, email, otp);
          return;
        }
        if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM)
          throw new Error("Email belum dikonfigurasi");
        const r = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + process.env.RESEND_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.MAIL_FROM,
            to: [email],
            subject: "Verifikasi K-OkkA",
            text:
              "Kode verifikasi " +
              otp +
              " berlaku selama 5 menit. Jangan bagikan kode ini.",
          }),
        });
        if (!r.ok) throw new Error("Pengiriman email gagal");
      },
    }),
  ],
});
