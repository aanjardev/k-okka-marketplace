import Pusher from "pusher";
import { db, local } from "./db";
const {
  PUSHER_APP_ID: appId,
  PUSHER_KEY: key,
  PUSHER_SECRET: secret,
  PUSHER_CLUSTER: cluster,
} = process.env;
export const events =
  appId && key && secret && cluster
    ? new Pusher({ appId, key, secret, cluster, useTLS: true, timeout: 5000 })
    : null;
export async function deliver() {
  const pending = await db.notice.findMany({
    where: {
      delivered: false,
      attempts: { lt: 6 },
      nextAttempt: { lte: new Date() },
    },
    include: {
      user: { select: { email: true, alerts: true, suspended: true } },
    },
    take: 40,
    orderBy: { createdAt: "asc" },
  });
  for (const n of pending) {
    const lease = await db.notice.updateMany({
      where: { id: n.id, delivered: false, attempts: n.attempts },
      data: {
        attempts: { increment: 1 },
        nextAttempt: new Date(Date.now() + 60000 * 2 ** n.attempts),
      },
    });
    if (!lease.count) continue;
    try {
      if (n.user.alerts && !n.user.suspended) {
        if (events) await events.trigger("private-" + n.userId, "update", {});
        if (!local && process.env.RESEND_API_KEY && process.env.MAIL_FROM) {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + process.env.RESEND_API_KEY,
              "Idempotency-Key": "notice-" + n.id,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: process.env.MAIL_FROM,
              to: [n.user.email],
              subject: "K-OkkA · Notifikasi",
              text: n.title + "\n" + process.env.BETTER_AUTH_URL + n.href,
            }),
            signal: AbortSignal.timeout(8000),
          });
          if (!res.ok) throw Error();
        }
      }
      await db.notice.update({
        where: { id: n.id },
        data: { delivered: true },
      });
    } catch {
      console.warn("Notifikasi tertunda", n.id);
    }
  }
}
