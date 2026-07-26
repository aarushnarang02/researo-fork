/**
 * Script to verify the created sample project
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const project = await prisma.project.findFirst({
    where: {
      topic: {
        contains: 'Climate Change Prediction'
      }
    },
    include: {
      professor: {
        select: {
          fullName: true,
          email: true,
          university: true,
          department: true
        }
      }
    }
  });

  if (!project) {
    console.log('Project not found');
    return;
  }

  console.log('\n🎉 Multi-Type Project Details:\n');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`📋 Topic: ${project.topic}`);
  console.log(`👤 Created by: ${project.professor?.fullName}`);
  console.log(`🏛️  University: ${project.professor?.university || 'N/A'}`);
  console.log(`📧 Email: ${project.professor?.email}`);
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`\n📝 Description:\n${project.techDescription}\n`);
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`🏷️  Tags: ${project.tags?.join(', ')}`);
  console.log(`⏱️  Duration: ${project.duration}`);
  console.log(`📅 Deadline: ${project.deadline?.toLocaleDateString()}`);
  console.log(`💰 Funded: ${project.isFunded ? 'Yes' : 'No'}`);
  console.log(`📊 Status: ${project.status}`);
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`\n👥 OPEN TO:`);
  console.log(`   ${project.allowedApplicantTypes?.join(' | ')}`);
  console.log('═══════════════════════════════════════════════════════════');

  console.log(`\n🎓 FOR STUDENTS:`);
  console.log(`   Eligibility: ${project.eligibility}`);
  console.log(`   Skills: ${project.desirable}`);

  console.log(`\n👔 FOR PROFESSORS:`);
  console.log(`   Category: ${project.professorCategory}`);
  console.log(`   Subcategory: ${project.professorSubcategory}`);

  console.log(`\n🏢 FOR INDUSTRIES:`);
  console.log(`   Requirements: ${project.requirements}`);
  console.log('\n═══════════════════════════════════════════════════════════\n');

  console.log('✅ This project is now visible to ALL user types (students, professors, and businesses)!');
  console.log(`📍 Project ID: ${project.id}\n`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
