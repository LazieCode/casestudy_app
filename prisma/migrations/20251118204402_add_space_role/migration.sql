-- CreateEnum
CREATE TYPE "SpaceRole" AS ENUM ('ADMIN', 'USER');

-- AlterTable
ALTER TABLE "SpaceMembership" ADD COLUMN     "role" "SpaceRole" NOT NULL DEFAULT 'USER';
