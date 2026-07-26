/*
  Warnings:

  - You are about to drop the column `emailVerificationExpires` on the `Business` table. All the data in the column will be lost.
  - You are about to drop the column `emailVerificationToken` on the `Business` table. All the data in the column will be lost.
  - You are about to drop the column `isEmailVerified` on the `Business` table. All the data in the column will be lost.
  - You are about to drop the column `emailVerificationExpires` on the `Professor` table. All the data in the column will be lost.
  - You are about to drop the column `emailVerificationToken` on the `Professor` table. All the data in the column will be lost.
  - You are about to drop the column `idCard` on the `Professor` table. All the data in the column will be lost.
  - You are about to drop the column `isApproved` on the `Professor` table. All the data in the column will be lost.
  - You are about to drop the column `isEmailVerified` on the `Professor` table. All the data in the column will be lost.
  - You are about to drop the column `emailVerificationExpires` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `emailVerificationToken` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `isEmailVerified` on the `Student` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Business" DROP COLUMN "emailVerificationExpires",
DROP COLUMN "emailVerificationToken",
DROP COLUMN "isEmailVerified";

-- AlterTable
ALTER TABLE "Professor" DROP COLUMN "emailVerificationExpires",
DROP COLUMN "emailVerificationToken",
DROP COLUMN "idCard",
DROP COLUMN "isApproved",
DROP COLUMN "isEmailVerified";

-- AlterTable
ALTER TABLE "Student" DROP COLUMN "emailVerificationExpires",
DROP COLUMN "emailVerificationToken",
DROP COLUMN "isEmailVerified";
