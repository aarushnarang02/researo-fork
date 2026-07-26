import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function createDemoUsers() {
  try {
    console.log('Creating demo users...');

    // Hash the password
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create demo student
    const existingStudent = await prisma.student.findUnique({
      where: { email: 'student@researo.com' },
    });

    if (!existingStudent) {
      const student = await prisma.student.create({
        data: {
          email: 'student@researo.com',
          password: hashedPassword,
          fullName: 'Demo Student',
          university: 'Demo University',
          course: 'Computer Science',
        },
      });
      console.log('Demo student created:', student.id);
    } else {
      console.log('Demo student already exists');
    }

    // Create demo professor
    const existingProfessor = await prisma.professor.findUnique({
      where: { email: 'professor@researo.com' },
    });

    if (!existingProfessor) {
      const professor = await prisma.professor.create({
        data: {
          email: 'professor@researo.com',
          password: hashedPassword,
          fullName: 'Dr. Demo Professor',
          university: 'Demo University',
          department: 'Computer Science',
          position: 'Professor',
          website: 'https://demo.university.edu',
        },
      });
      console.log('Demo professor created:', professor.id);
    } else {
      console.log('Demo professor already exists');
    }

    // Create demo business
    const existingBusiness = await prisma.business.findUnique({
      where: { email: 'business@researo.com' },
    });

    if (!existingBusiness) {
      const business = await prisma.business.create({
        data: {
          email: 'business@researo.com',
          password: hashedPassword,
          companyName: 'Demo Tech Corp',
          industry: 'Technology',
          description: 'A demo technology company for testing purposes',
        },
      });
      console.log('Demo business created:', business.id);
    } else {
      console.log('Demo business already exists');
    }

    console.log('\n=== Demo Credentials ===');
    console.log('Student: student@researo.com / password123');
    console.log('Professor: professor@researo.com / password123');
    console.log('Business: business@researo.com / password123');
    console.log('========================\n');

  } catch (error) {
    console.error('Error creating demo users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the function
createDemoUsers();