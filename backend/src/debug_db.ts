import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log("Checking User table...");
  const users = await prisma.user.findMany({
    select: { id: true, username: true, role: true }
  });
  console.log("Existing Users:", JSON.stringify(users, null, 2));

  console.log("\nChecking HmsAdmission foreign keys...");
  const admissionCount = await prisma.hmsAdmission.count();
  console.log("Total Admissions:", admissionCount);
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
