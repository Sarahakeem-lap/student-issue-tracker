-- CreateEnum
CREATE TYPE "StaffPermission" AS ENUM ('VIEW_TICKETS', 'FILTER_TICKETS', 'UPDATE_TICKET_STATUS', 'RESOLVE_TICKETS', 'VERIFY_PAYMENTS');

-- AlterTable
ALTER TABLE "StaffProfile" ADD COLUMN     "permissions" "StaffPermission"[] DEFAULT ARRAY[]::"StaffPermission"[];
