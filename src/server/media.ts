import { AwsClient } from "aws4fetch";
import { check, type Tx } from "./db";
export async function object(id: string, data?: Uint8Array<ArrayBuffer>) {
  const {
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_BUCKET,
    R2_ACCOUNT_ID,
  } = process.env;
  check(accessKeyId && secretAccessKey && R2_BUCKET && R2_ACCOUNT_ID);
  const client = new AwsClient({
    service: "s3",
    region: "auto",
    accessKeyId,
    secretAccessKey,
  });
  const r = await client.fetch(
    "https://" +
      R2_ACCOUNT_ID +
      ".r2.cloudflarestorage.com/" +
      R2_BUCKET +
      "/" +
      id +
      ".webp",
    data
      ? { method: "PUT", body: data, headers: { "Content-Type": "image/webp" } }
      : {},
  );
  check(r.ok, "Penyimpanan tidak tersedia", 503);
  return r;
}
export async function validatePhoto(
  tx: Tx,
  userId: string,
  id: unknown,
  visible: boolean,
) {
  if (!id) return undefined;
  check(typeof id === "string" && /^upload-[a-f0-9-]{36}$/.test(id));
  check(
    await tx.photo.findFirst({
      where: { id, public: visible, ...(visible ? {} : { ownerId: userId }) },
      select: { id: true },
    }),
  );
  return id;
}
