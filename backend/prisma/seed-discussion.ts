import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Find the first professor (Sarita Azad)
  const professor = await prisma.professor.findFirst({
    where: {
      fullName: {
        contains: 'Sarita'
      }
    }
  });

  if (!professor) {
    // Try to find any professor
    const anyProfessor = await prisma.professor.findFirst();
    if (!anyProfessor) {
      console.log('No professors found in database');
      return;
    }
    console.log('Using professor:', anyProfessor.fullName);

    // Create discussion for this professor
    const discussion = await prisma.post.create({
      data: {
        title: 'Best practices for AI in Climate Research',
        content: 'I wanted to start a discussion about how we can effectively integrate AI and machine learning techniques into climate change research. What are your experiences with using neural networks for climate prediction models? Have you found any particular architectures that work better than others for time-series climate data?\n\nI\'ve been experimenting with LSTM networks and transformer-based models, and I\'d love to hear about other approaches being used in the field.',
        postType: 'DISCUSSION',
        authorType: 'PROFESSOR',
        professorId: anyProfessor.id,
        isPublic: true,
        mediaUrls: [],
      }
    });
    console.log('Created discussion:', discussion.id, discussion.title);
    return;
  }

  console.log('Found professor:', professor.fullName, professor.id);

  // Create a test discussion
  const discussion = await prisma.post.create({
    data: {
      title: 'Best practices for AI in Climate Research',
      content: 'I wanted to start a discussion about how we can effectively integrate AI and machine learning techniques into climate change research. What are your experiences with using neural networks for climate prediction models? Have you found any particular architectures that work better than others for time-series climate data?\n\nI\'ve been experimenting with LSTM networks and transformer-based models, and I\'d love to hear about other approaches being used in the field.',
      postType: 'DISCUSSION',
      authorType: 'PROFESSOR',
      professorId: professor.id,
      isPublic: true,
      mediaUrls: [],
    }
  });

  console.log('Created discussion:', discussion.id, discussion.title);

  // Add a sample comment
  const comment = await prisma.postComment.create({
    data: {
      postId: discussion.id,
      content: 'Great topic! I\'ve had success with ensemble methods combining traditional physics-based models with ML predictions. The key is using domain knowledge to constrain the ML model outputs.',
      authorType: 'PROFESSOR',
      authorId: professor.id,
    }
  });

  console.log('Added comment:', comment.id);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
