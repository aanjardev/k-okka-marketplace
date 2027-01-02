ALTER TABLE "StoreOrder" ADD COLUMN "escalatedAt" TIMESTAMP(3),
  ADD COLUMN "resolution" TEXT,
  ADD COLUMN "commissionRate" INTEGER;
CREATE INDEX "StoreOrder_status_updatedAt_idx" ON "StoreOrder"("status", "updatedAt");
ALTER TABLE "Withdrawal" ADD COLUMN "requestKey" TEXT;
CREATE UNIQUE INDEX "Withdrawal_storeId_requestKey_key" ON "Withdrawal"("storeId","requestKey");
UPDATE "StoreOrder" SET "commission"=0, "net"=0 WHERE "status" IN ('CANCELLED','REFUNDED');
