-- CreateEnum
CREATE TYPE "ApplicantType" AS ENUM ('STUDENT', 'PROFESSOR', 'BUSINESS');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "allowedApplicantTypes" "ApplicantType"[] DEFAULT ARRAY['STUDENT']::"ApplicantType"[],
ADD COLUMN     "professorCategory" TEXT,
ADD COLUMN     "professorSubcategory" TEXT;
