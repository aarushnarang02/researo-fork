/**
 * Script to create a sample multi-type project for Professor Sarita Azad
 */

import { PrismaClient, ApplicantType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating sample multi-type project...');

  // Find Professor Sarita Azad
  const professor = await prisma.professor.findFirst({
    where: {
      fullName: {
        contains: 'Sarita',
        mode: 'insensitive'
      }
    }
  });

  if (!professor) {
    console.error('Professor Sarita Azad not found in database');
    process.exit(1);
  }

  console.log(`Found professor: ${professor.fullName} (ID: ${professor.id})`);

  // Create a multi-type project
  const project = await prisma.project.create({
    data: {
      professorId: professor.id,
      type: 'PROFESSOR_PROJECT',
      topic: 'AI-Driven Climate Change Prediction and Mitigation Strategies',
      techDescription: 'This interdisciplinary research project aims to develop advanced AI models for predicting climate change impacts and proposing effective mitigation strategies. We will combine machine learning, environmental science, and policy analysis to create actionable solutions for sustainable development. The project involves collaboration between academia, industry partners, and research students to build comprehensive climate models that can inform policy decisions and corporate sustainability initiatives.',
      tags: ['Artificial Intelligence', 'Climate Change', 'Machine Learning', 'Environmental Science', 'Sustainability', 'Data Analytics', 'Policy Research'],
      duration: '12 months',
      deadline: new Date('2026-03-15'),
      status: 'OPEN',
      category: 'PROFESSOR_COLLABORATION',
      isFunded: true,

      // Multi-type collaboration - open to all three types
      allowedApplicantTypes: [
        ApplicantType.STUDENT,
        ApplicantType.PROFESSOR,
        ApplicantType.BUSINESS
      ],

      // Student-specific fields
      eligibility: 'Graduate students (Master\'s or PhD) in Computer Science, Environmental Science, Data Science, or related fields. Minimum GPA of 3.5. Prior research experience preferred but not required.',
      desirable: 'Python programming, TensorFlow/PyTorch, Climate modeling, Statistical analysis, Research paper writing, Data visualization (Matplotlib, Seaborn), Cloud computing (AWS/GCP)',

      // Professor-specific fields
      professorCategory: 'Computer Science & Environmental Science',
      professorSubcategory: 'Artificial Intelligence, Climate Informatics, Computational Sustainability',

      // Industry-specific fields
      requirements: 'Seeking industry partners with expertise in climate technology, renewable energy, or environmental consulting. Partners should be willing to provide real-world datasets, computational resources, and domain expertise. Opportunities for co-authorship on publications and joint patent applications. Ideal partners include tech companies with sustainability initiatives, environmental consulting firms, or renewable energy companies.',
    }
  });

  console.log('\n✅ Sample project created successfully!');
  console.log(`Project ID: ${project.id}`);
  console.log(`Topic: ${project.topic}`);
  console.log(`Allowed Applicant Types: ${project.allowedApplicantTypes.join(', ')}`);
  console.log(`Status: ${project.status}`);
  console.log(`Deadline: ${project.deadline?.toLocaleDateString()}`);

  // Create notifications for all user types
  console.log('\nCreating notifications for students, professors, and businesses...');

  // Get some students, professors, and businesses to notify
  const students = await prisma.student.findMany({ take: 5 });
  const professors = await prisma.professor.findMany({
    where: {
      id: { not: professor.id } // Don't notify the creator
    },
    take: 5
  });
  const businesses = await prisma.business.findMany({ take: 5 });

  let notificationCount = 0;

  // Notify students
  for (const student of students) {
    await prisma.notification.create({
      data: {
        studentId: student.id,
        type: 'PROJECT_APPLICATION',
        content: JSON.stringify({
          name: professor.fullName,
          avatar: professor.photoUrl,
          type: 'project',
          title: project.topic,
          senderId: professor.id,
          action: 'posted'
        }),
        message: `${professor.fullName} posted a new project: ${project.topic}`,
        isRead: false,
        actionUrl: `/projects/${project.id}`
      }
    });
    notificationCount++;
  }

  // Notify professors
  for (const prof of professors) {
    await prisma.notification.create({
      data: {
        professorId: prof.id,
        type: 'PROJECT_APPLICATION',
        content: JSON.stringify({
          name: professor.fullName,
          avatar: professor.photoUrl,
          type: 'project',
          title: project.topic,
          senderId: professor.id,
          action: 'posted'
        }),
        message: `${professor.fullName} posted a new collaboration opportunity: ${project.topic}`,
        isRead: false,
        actionUrl: `/projects/${project.id}`
      }
    });
    notificationCount++;
  }

  // Notify businesses
  for (const business of businesses) {
    await prisma.notification.create({
      data: {
        businessId: business.id,
        type: 'PROJECT_APPLICATION',
        content: JSON.stringify({
          name: professor.fullName,
          avatar: professor.photoUrl,
          type: 'project',
          title: project.topic,
          senderId: professor.id,
          action: 'posted'
        }),
        message: `${professor.fullName} posted a new industry partnership opportunity: ${project.topic}`,
        isRead: false,
        actionUrl: `/projects/${project.id}`
      }
    });
    notificationCount++;
  }

  console.log(`✅ Created ${notificationCount} notifications`);
  console.log('\n🎉 Sample multi-type project setup complete!');
}

main()
  .catch((e) => {
    console.error('Error creating sample project:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
