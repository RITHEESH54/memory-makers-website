-- AlterTable
ALTER TABLE "Enquiry" ADD COLUMN     "address" TEXT,
ADD COLUMN     "eventDate" TEXT,
ADD COLUMN     "eventType" TEXT,
ADD COLUMN     "location" TEXT,
ADD COLUMN     "selectedServices" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "venue" TEXT,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "message" DROP NOT NULL;
