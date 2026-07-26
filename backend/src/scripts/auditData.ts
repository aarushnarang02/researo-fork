import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function auditData() {
  console.log("\n========== STUDENTS ==========");
  const students = await prisma.student.findMany({
    select: { id: true, email: true, fullName: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  students.forEach((s) =>
    console.log(`  [${s.id}] ${s.fullName} — ${s.email} (joined ${s.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== PROFESSORS ==========");
  const professors = await prisma.professor.findMany({
    select: { id: true, email: true, fullName: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  professors.forEach((p) =>
    console.log(`  [${p.id}] ${p.fullName} — ${p.email} (joined ${p.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== BUSINESSES ==========");
  const businesses = await prisma.business.findMany({
    select: { id: true, email: true, companyName: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  businesses.forEach((b) =>
    console.log(`  [${b.id}] ${b.companyName} — ${b.email} (joined ${b.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== PROJECTS ==========");
  const projects = await prisma.project.findMany({
    select: { id: true, topic: true, type: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  projects.forEach((p) =>
    console.log(`  [${p.id}] [${p.type}] ${p.topic ?? "(no topic)"} (created ${p.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== POSTS ==========");
  const posts = await prisma.post.findMany({
    select: { id: true, content: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  posts.forEach((p) =>
    console.log(`  [${p.id}] "${p.content?.slice(0, 60)}..." (created ${p.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== DISCUSSIONS ==========");
  const discussions = await prisma.discussion.findMany({
    select: { id: true, title: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  discussions.forEach((d) =>
    console.log(`  [${d.id}] ${d.title} (created ${d.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== BLOGS ==========");
  const blogs = await prisma.blog.findMany({
    select: { id: true, title: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  blogs.forEach((b) =>
    console.log(`  [${b.id}] ${b.title} (created ${b.createdAt.toISOString().slice(0, 10)})`)
  );

  console.log("\n========== SUMMARY ==========");
  console.log(`  Students:    ${students.length}`);
  console.log(`  Professors:  ${professors.length}`);
  console.log(`  Businesses:  ${businesses.length}`);
  console.log(`  Projects:    ${projects.length}`);
  console.log(`  Posts:       ${posts.length}`);
  console.log(`  Discussions: ${discussions.length}`);
  console.log(`  Blogs:       ${blogs.length}`);

  await prisma.$disconnect();
}

auditData().catch(console.error);
