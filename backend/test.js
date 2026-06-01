const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const c = await prisma.hmsExtraCharge.count({ where: { doctorRevenueAmount: { gt: 0 } } });
    const s = await prisma.hmsSurgeryTeam.count({ where: { feeAmount: { gt: 0 } } });
    console.log({ charges: c, surgeries: s });

    const surgeries = await prisma.hmsSurgeryTeam.findMany({
        include: { admission: { select: { admittedAt: true } } }
    });
    console.log('Surgeries:', JSON.stringify(surgeries, null, 2).slice(0, 1000));
}

main().finally(() => prisma.$disconnect());
