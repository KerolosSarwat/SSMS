const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    let dateStart = new Date("2026-03-01");
    let dateEnd = new Date("2026-03-31");
    dateEnd.setHours(23, 59, 59, 999);

    const surgeryWhere = {
        feeAmount: { gt: 0 },
        admission: { admittedAt: { gte: dateStart, lte: dateEnd } }
    };

    const surgeryTeamRecords = await prisma.hmsSurgeryTeam.findMany({
        where: surgeryWhere,
        include: {
            doctor: { select: { id: true, name: true, specialization: true } },
            admission: {
                include: {
                    patient: { select: { firstName: true, lastName: true } },
                    surgeryPackage: { select: { name: true, surgeryType: true } }
                }
            }
        },
        orderBy: { admission: { admittedAt: 'desc' } }
    });

    console.log("Records found:", surgeryTeamRecords.length);
    if (surgeryTeamRecords.length > 0) {
        console.log("First record:", JSON.stringify(surgeryTeamRecords[0], null, 2));
    }
}

main().finally(() => prisma.$disconnect());
