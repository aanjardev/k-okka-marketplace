ALTER TABLE "Address"
  ADD COLUMN "label" TEXT NOT NULL DEFAULT 'Rumah',
  ADD COLUMN "recipient" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "phone" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "village" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "region" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "notes" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;
UPDATE "Address" a SET "recipient" = u."name", "phone" = u."phone" FROM "User" u WHERE a."userId" = u.id;
WITH ranked AS (
 SELECT id, row_number() OVER (PARTITION BY "userId" ORDER BY main DESC, id) AS rn FROM "Address"
)
UPDATE "Address" a SET main = (r.rn=1) FROM ranked r WHERE a.id=r.id;
CREATE UNIQUE INDEX "Address_one_primary" ON "Address" ("userId") WHERE main;
DROP INDEX "Address_userId_detail_key";
CREATE UNIQUE INDEX "Address_userId_village_detail_recipient_key" ON "Address" ("userId", "village", "detail", "recipient");
