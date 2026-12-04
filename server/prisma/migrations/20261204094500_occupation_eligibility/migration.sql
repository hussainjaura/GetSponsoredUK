-- AlterTable
ALTER TABLE "Occupation" ADD COLUMN     "eligibilityNote" TEXT,
ADD COLUMN     "eligibleUntil" TIMESTAMP(3),
ADD COLUMN     "nationalPayScale" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "salaryListNote" TEXT,
ADD COLUMN     "salaryListUntil" TIMESTAMP(3),
ALTER COLUMN "goingRate" DROP NOT NULL;
