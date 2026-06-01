const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixTestCharges() {
    try {
        console.log('🔧 Fixing test charges with proper doctor revenue...\n');

        // 1. Get doctors and services
        const doctors = await prisma.doctor.findMany();
        const services = await prisma.hmsService.findMany();
        const admissions = await prisma.hmsAdmission.findMany();

        if (doctors.length === 0 || services.length === 0 || admissions.length === 0) {
            console.log('❌ Missing required data (doctors, services, or admissions)');
            return;
        }

        // 2. Delete existing charges with null revenue
        const deletedCharges = await prisma.hmsExtraCharge.deleteMany({
            where: {
                doctorRevenueAmount: null
            }
        });
        console.log(`✅ Deleted ${deletedCharges.count} charges with null revenue`);

        // 3. Create proper doctor service rules
        console.log('Creating doctor service rules...');
        for (const doctor of doctors) {
            for (const service of services) {
                const existingRule = await prisma.hmsServiceDoctorRule.findFirst({
                    where: {
                        doctorId: doctor.id,
                        hmsServiceId: service.id
                    }
                });
                
                if (!existingRule) {
                    await prisma.hmsServiceDoctorRule.create({
                        data: {
                            doctorId: doctor.id,
                            hmsServiceId: service.id,
                            revenueType: 'PERCENTAGE',
                            amount: 30 // 30% revenue share
                        }
                    });
                }
            }
        }
        console.log('✅ Doctor service rules created/updated');

        // 4. Create new test charges with proper revenue
        console.log('Creating new test charges...');
        let totalChargesCreated = 0;

        for (let i = 0; i < 10; i++) {
            const service = services[i % services.length];
            const doctor = doctors[i % doctors.length];
            const admission = admissions[i % admissions.length];
            
            // Calculate doctor revenue
            const doctorRevenue = await prisma.hmsServiceDoctorRule.findFirst({
                where: {
                    doctorId: doctor.id,
                    hmsServiceId: service.id
                }
            });
            
            let revenueAmount = 0;
            if (doctorRevenue) {
                if (doctorRevenue.revenueType === 'PERCENTAGE') {
                    revenueAmount = (parseFloat(service.basePrice.toString()) * parseFloat(doctorRevenue.amount.toString())) / 100;
                } else {
                    revenueAmount = parseFloat(doctorRevenue.amount.toString());
                }
            }

            await prisma.hmsExtraCharge.create({
                data: {
                    admissionId: admission.id,
                    description: service.name,
                    amount: parseFloat(service.basePrice.toString()),
                    quantity: 1,
                    category: 'SERVICE',
                    performerDoctorId: doctor.id,
                    hmsServiceId: service.id,
                    doctorRevenueAmount: revenueAmount,
                    chargedByUserId: 1,
                    isAutomatic: false,
                    isVoided: false,
                    createdAt: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)) // Different dates over past 10 days
                }
            });
            
            totalChargesCreated++;
        }

        console.log(`✅ Created ${totalChargesCreated} new test charges`);

        // 5. Verify the charges
        const finalCharges = await prisma.hmsExtraCharge.findMany({
            where: {
                doctorRevenueAmount: { gt: 0 }
            },
            include: {
                performerDoctor: true,
                admission: { include: { patient: true } },
                hmsService: true
            }
        });

        console.log('\n📋 Final Verification:');
        console.log(`Total charges with revenue: ${finalCharges.length}`);
        
        const revenueByDoctor = finalCharges.reduce((acc, charge) => {
            const doctorName = charge.performerDoctor?.name || 'Unknown';
            acc[doctorName] = (acc[doctorName] || 0) + parseFloat(charge.doctorRevenueAmount?.toString() || '0');
            return acc;
        }, {});

        console.log('\n💰 Revenue by Doctor:');
        Object.entries(revenueByDoctor).forEach(([doctor, revenue]) => {
            console.log(`   Dr. ${doctor}: ${revenue.toFixed(2)} EGP`);
        });

        console.log('\n🎉 Test data is now ready for the doctor revenue report!');

    } catch (error) {
        console.error('❌ Error fixing test charges:', error);
    } finally {
        await prisma.$disconnect();
    }
}

fixTestCharges();
