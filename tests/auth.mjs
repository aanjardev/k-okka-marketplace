import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const origin = "http://localhost:3000";
assert(
  process.env.MARKET_MODE === "local" &&
    process.env.BETTER_AUTH_URL === origin &&
    process.env.LOCAL_SERVER_LOG,
);
const email = randomUUID() + "@example.test",
  password = randomUUID();
async function request(route, body) {
  const result = await fetch(origin + "/api/auth/" + route, {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, email }),
  });
  assert.equal(result.status, 200, route + " " + result.status);
}
function otp(type) {
  const line = readFileSync(process.env.LOCAL_SERVER_LOG, "utf8")
    .split("\n")
    .find((s) => s.includes(type + " " + email + " "));
  assert(line, "Missing local code for " + type);
  return line.trim().split(" ").at(-1);
}
await request("sign-up/email", { name: "Tes OTP", password });
await request("email-otp/verify-email", { otp: otp("email-verification") });
await request("sign-in/email", { password });
await request("email-otp/send-verification-otp", { type: "forget-password" });
const next = randomUUID();
await request("email-otp/reset-password", {
  otp: otp("forget-password"),
  password: next,
});
await request("sign-in/email", { password: next });
console.log("OTP, login dan reset berhasil");
