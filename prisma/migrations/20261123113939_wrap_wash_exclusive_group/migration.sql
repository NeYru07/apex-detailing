-- AlterEnum
ALTER TYPE "ServiceCategory" ADD VALUE 'WRAP';

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "exclusiveGroup" TEXT;
