import "dotenv/config";
import { Queue, Worker } from "bullmq";
import { sandbox, reconcileSandbox } from "./providers";
import { serial, db } from "./db";
import { sweep } from "./trade";
import { deliver } from "./events";
let cursor = "";
async function run() {
  await serial(sweep);
  if (sandbox) {
    const attempts = await db.payment.findMany({
      where: {
        id: { gt: cursor },
        status: "PENDING",
        external: true,
        redirect: { not: null },
      },
      orderBy: { id: "asc" },
      select: { id: true },
      take: 25,
    });
    cursor = attempts.length === 25 ? attempts[24].id : "";
    const results = await Promise.allSettled(
      attempts.map((a) => reconcileSandbox(a.id)),
    );
    if (results.some((r) => r.status === "rejected"))
      console.warn("Sebagian pengecekan gateway tertunda");
  }
  await deliver();
}
async function start() {
  if (process.argv.includes("--once"))
    return run().finally(() => db.$disconnect());
  if (process.env.REDIS_URL) {
    const connection = { url: process.env.REDIS_URL };
    const queue = new Queue("kokka", { connection });
    await queue.upsertJobScheduler(
      "periodic",
      { every: 10000 },
      {
        name: "periodic",
        opts: {
          attempts: 3,
          backoff: { type: "exponential", delay: 2000 },
          removeOnComplete: 100,
          removeOnFail: 100,
        },
      },
    );
    const worker = new Worker("kokka", run, { connection });
    worker.on("failed", () => console.error("Pekerjaan latar gagal"));
    return;
  }
  async function loop() {
    try {
      await run();
    } catch {
      console.error("Gagal memproses pesanan");
    }
    setTimeout(loop, 10000);
  }
  await loop();
}
void start();
