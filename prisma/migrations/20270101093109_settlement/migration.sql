-- AlterTable
ALTER TABLE "Address" ADD COLUMN     "postal" TEXT;

-- AlterTable
ALTER TABLE "Issue" ADD COLUMN     "photo" TEXT;

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "photo" TEXT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "external" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "redirect" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Review" ADD COLUMN     "photo" TEXT;

-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "bank" TEXT,
ADD COLUMN     "postal" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "superAdmin" BOOLEAN NOT NULL DEFAULT false;
