const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createTestData() {
    try {
        console.log('🧪 Creating test data for doctor revenue report...\n');

        // 1. Check if we have users and create test user if needed
        const userCount = await prisma.user.count();
        if (userCount === 0) {
            console.log('Creating test user...');
            const hashedPassword = await bcrypt.hash('password123', 10);
            await prisma.user.create({
                data: {
                    username: 'testuser',
                    passwordHash: hashedPassword,
                    role: 'ADMINISTRATOR'
                }
            });
            console.log('✅ Test user created');
        }

        // 2. Check if we have doctors and create test doctors if needed
        const doctors = await prisma.doctor.findMany();
        if (doctors.length === 0) {
            console.log('Creating test doctors...');
            const doctor1 = await prisma.doctor.create({
                data: {
                    name: 'Dr. Ahmed Mohamed',
                    specialization: 'Cardiology',
                    clinicId: 1
                }
            });
            
            const doctor2 = await prisma.doctor.create({
                data: {
                    name: 'Dr. Sara Ali',
                    specialization: 'Radiology',
                    clinicId: 1
                }
            });
            
            console.log('✅ Test doctors created');
        } else {
            console.log(`✅ Found ${doctors.length} existing doctors`);
        }

        // 3. Check if we have services and create test services if needed
        const services = await prisma.hmsService.findMany();
        if (services.length === 0) {
            console.log('Creating test services...');
            
            const service1 = await prisma.hmsService.create({
                data: {
                    name: 'ECG Consultation',
                    category: 'SERVICE',
                    basePrice: 300,
                    isActive: true
                }
            });
            
            const service2 = await prisma.hmsService.create({
                data: {
                    name: 'X-Ray Chest',
                    category: 'SERVICE', 
                    basePrice: 250,
                    isActive: true
                }
            });
            
            const service3 = await prisma.hmsService.create({
                data: {
                    name: 'Blood Test Panel',
                    category: 'SERVICE',
                    basePrice: 150,
                    isActive: true
                }
            });
            
            console.log('✅ Test services created');
        } else {
            console.log(`✅ Found ${services.length} existing services`);
        }

        // 4. Create doctor service rules
        const allDoctors = await prisma.doctor.findMany();
        const allServices = await prisma.hmsService.findMany();
        
        console.log('Creating doctor service rules...');
        for (const doctor of allDoctors) {
            for (const service of allServices) {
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
        console.log('✅ Doctor service rules created');

        // 5. Check if we have patients and create test patients if needed
        const patients = await prisma.patient.findMany();
        if (patients.length === 0) {
            console.log('Creating test patients...');
            
            await prisma.patient.create({
                data: {
                    firstName: 'John',
                    lastName: 'Doe',
                    phone: '1234567890',
                    mRN: 'P-00001'
                }
            });
            
            await prisma.patient.create({
                data: {
                    firstName: 'Fatima',
                    lastName: 'Ali',
                    phone: '0987654321',
                    mRN: 'P-00002'
                }
            });
            
            console.log('✅ Test patients created');
        } else {
            console.log(`✅ Found ${patients.length} existing patients`);
        }

        // 6. Create test admissions if needed
        const admissions = await prisma.hmsAdmission.findMany();
        if (admissions.length === 0) {
            console.log('Creating test admissions...');
            
            const testPatient = await prisma.patient.findFirst();
            const testDoctor = await prisma.doctor.findFirst();
            
            if (testPatient && testDoctor) {
                const admission = await prisma.hmsAdmission.create({
                    data: {
                        admissionNumber: 'ADM-2024-0001',
                        patientId: testPatient.id,
                        admissionType: 'WARD',
                        billingMode: 'CASH',
                        doctorId: testDoctor.id,
                        totalAmount: 1000,
                        totalPaid: 500,
                        admittedAt: new Date(),
                        createdByUserId: 1
                    }
                });
                
                console.log('✅ Test admission created');
                
                // 7. Create some test service charges
                console.log('Creating test service charges...');
                
                const testServices = await prisma.hmsService.findMany();
                const testDoctors = await prisma.doctor.findMany();
                
                for (let i = 0; i < 5; i++) {
                    const service = testServices[i % testServices.length];
                    const doctor = testDoctors[i % testDoctors.length];
                    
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
                            createdAt: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)) // Different dates
                        }
                    });
                }
                
                console.log('✅ Test service charges created');
            }
        } else {
            console.log(`✅ Found ${admissions.length} existing admissions`);
        }

        console.log('\n🎉 Test data creation completed!');
        console.log('\n📋 Summary:');
        console.log(`   - Users: ${await prisma.user.count()}`);
        console.log(`   - Doctors: ${await prisma.doctor.count()}`);
        console.log(`   - Services: ${await prisma.hmsService.count()}`);
        console.log(`   - Patients: ${await prisma.patient.count()}`);
        console.log(`   - Admissions: ${await prisma.hmsAdmission.count()}`);
        console.log(`   - Service Charges: ${await prisma.hmsExtraCharge.count()}`);
        console.log(`   - Doctor Rules: ${await prisma.hmsServiceDoctorRule.count()}`);
        
        console.log('\n💡 You can now test the doctor revenue report!');
        console.log('   - Login with: username="testuser", password="password123"');
        console.log('   - Navigate to the doctor revenue report page');

    } catch (error) {
        console.error('❌ Error creating test data:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestData();
