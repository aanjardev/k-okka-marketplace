import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const scope = globalThis as typeof globalThis & { kokka?: PrismaClient };
export const db = (scope.kokka ??= new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
}));
export type Tx = Prisma.TransactionClient;
export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
export function check(
  ok: unknown,
  message = "Tidak diizinkan",
  status = 403,
): asserts ok {
  if (!ok) throw new Problem(message, status);
}
export function serial<T>(run: (tx: Tx) => Promise<T>) {
  return db.$transaction(run, {
    isolationLevel: "Serializable",
    timeout: 15000,
  });
}
export const local =
  process.env.MARKET_MODE === "local" &&
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(
    process.env.BETTER_AUTH_URL ?? "",
  );
