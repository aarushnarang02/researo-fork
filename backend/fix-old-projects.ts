/**
 * Data migration script to fix old projects
 * Sets allowedApplicantTypes to all three types for projects created before the multi-type feature
 */

import { PrismaClient, ApplicantType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting data migration to fix old projects...');

  // Find all projects that only have STUDENT in allowedApplicantTypes
  // These are likely old projects that got the default value during migration
  const projectsToUpdate = await prisma.project.findMany({
    where: {
      allowedApplicantTypes: {
        equals: [ApplicantType.STUDENT]
      }
    },
    select: {
      id: true,
      topic: true,
      createdAt: true,
      allowedApplicantTypes: true
    }
  });

  console.log(`Found ${projectsToUpdate.length} projects with only STUDENT applicant type`);

  if (projectsToUpdate.length === 0) {
    console.log('No projects to update. Migration complete.');
    return;
  }

  // Update these projects to accept all three types
  const updateResult = await prisma.project.updateMany({
    where: {
      id: {
        in: projectsToUpdate.map(p => p.id)
      }
    },
    data: {
      allowedApplicantTypes: [
        ApplicantType.STUDENT,
        ApplicantType.PROFESSOR,
        ApplicantType.BUSINESS
      ]
    }
  });

  console.log(`Updated ${updateResult.count} projects to accept all applicant types`);

  // Verify the update
  const verifyCount = await prisma.project.count({
    where: {
      allowedApplicantTypes: {
        hasEvery: [ApplicantType.STUDENT, ApplicantType.PROFESSOR, ApplicantType.BUSINESS]
      }
    }
  });

  console.log(`Verification: ${verifyCount} projects now accept all applicant types`);
  console.log('Data migration complete!');
}

main()
  .catch((e) => {
    console.error('Error during migration:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
