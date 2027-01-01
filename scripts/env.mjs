import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const secret = () => randomBytes(32).toString("hex");
const password = secret();
const env = readFileSync(".env.example", "utf8")
  .replace("replace-with-at-least-32-random-characters", secret())
  .replaceAll("replace", password)
  .replace("SEED_PASSWORD=", "SEED_PASSWORD=" + secret());
writeFileSync(".env", env, { flag: "wx", mode: 0o600 });
