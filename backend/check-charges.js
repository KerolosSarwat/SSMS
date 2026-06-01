const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkCharges() {
  try {
    const charges = await prisma.hmsExtraCharge.findMany({
      include: {
        performerDoctor: true,
        admission: { include: { patient: true } },
        hmsService: true
      }
    });
    
    console.log(`Found ${charges.length} charges:`);
    charges.forEach(charge => {
      console.log(`- ${charge.description}: ${charge.doctorRevenueAmount} EGP for Dr. ${charge.performerDoctor?.name}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCharges();
