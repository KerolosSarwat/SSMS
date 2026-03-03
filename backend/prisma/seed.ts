import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting database seed...');

    // Seed Clinics
    console.log('Seeding clinics...');
    const clinics = await Promise.all([
        prisma.clinic.upsert({
            where: { id: 1 },
            update: {},
            create: {
                name: 'General Medicine',
                maxBookingsPerDay: 50,
            },
        }),
        prisma.clinic.upsert({
            where: { id: 2 },
            update: {},
            create: {
                name: 'Emergency',
                maxBookingsPerDay: 100,
            },
        }),
        prisma.clinic.upsert({
            where: { id: 3 },
            update: {},
            create: {
                name: 'Pediatrics (Babies)',
                maxBookingsPerDay: 40,
            },
        }),
        prisma.clinic.upsert({
            where: { id: 4 },
            update: {},
            create: {
                name: 'Cardiology',
                maxBookingsPerDay: 30,
            },
        }),
        prisma.clinic.upsert({
            where: { id: 5 },
            update: {},
            create: {
                name: 'Orthopedics',
                maxBookingsPerDay: 35,
            },
        }),
        prisma.clinic.upsert({
            where: { id: 6 },
            update: {},
            create: {
                name: 'Dermatology',
                maxBookingsPerDay: 30,
            },
        }),
    ]);
    console.log(`Created ${clinics.length} clinics`);

    // Seed Services
    console.log('Seeding services...');
    const services = [];

    // General Medicine Services
    services.push(
        await prisma.service.upsert({
            where: { id: 1 },
            update: {},
            create: { name: 'General Examination', durationMins: 30, price: 50.00, clinicId: 1 },
        }),
        await prisma.service.upsert({
            where: { id: 2 },
            update: {},
            create: { name: 'Consultation', durationMins: 20, price: 30.00, clinicId: 1 },
        }),
        await prisma.service.upsert({
            where: { id: 3 },
            update: {},
            create: { name: 'Follow-up Visit', durationMins: 15, price: 25.00, clinicId: 1 },
        })
    );

    // Emergency Services
    services.push(
        await prisma.service.upsert({
            where: { id: 4 },
            update: {},
            create: { name: 'Emergency Treatment', durationMins: 45, price: 100.00, clinicId: 2 },
        }),
        await prisma.service.upsert({
            where: { id: 5 },
            update: {},
            create: { name: 'Urgent Care', durationMins: 30, price: 75.00, clinicId: 2 },
        })
    );

    // Pediatrics Services
    services.push(
        await prisma.service.upsert({
            where: { id: 6 },
            update: {},
            create: { name: 'Baby Checkup', durationMins: 30, price: 45.00, clinicId: 3 },
        }),
        await prisma.service.upsert({
            where: { id: 7 },
            update: {},
            create: { name: 'Vaccination', durationMins: 15, price: 35.00, clinicId: 3 },
        }),
        await prisma.service.upsert({
            where: { id: 8 },
            update: {},
            create: { name: 'Pediatric Consultation', durationMins: 25, price: 40.00, clinicId: 3 },
        })
    );

    // Cardiology Services
    services.push(
        await prisma.service.upsert({
            where: { id: 9 },
            update: {},
            create: { name: 'Cardiac Examination', durationMins: 40, price: 80.00, clinicId: 4 },
        }),
        await prisma.service.upsert({
            where: { id: 10 },
            update: {},
            create: { name: 'ECG Test', durationMins: 20, price: 50.00, clinicId: 4 },
        })
    );

    // Orthopedics Services
    services.push(
        await prisma.service.upsert({
            where: { id: 11 },
            update: {},
            create: { name: 'Orthopedic Consultation', durationMins: 30, price: 60.00, clinicId: 5 },
        }),
        await prisma.service.upsert({
            where: { id: 12 },
            update: {},
            create: { name: 'X-Ray Analysis', durationMins: 25, price: 55.00, clinicId: 5 },
        })
    );

    // Dermatology Services
    services.push(
        await prisma.service.upsert({
            where: { id: 13 },
            update: {},
            create: { name: 'Skin Examination', durationMins: 25, price: 45.00, clinicId: 6 },
        }),
        await prisma.service.upsert({
            where: { id: 14 },
            update: {},
            create: { name: 'Dermatology Consultation', durationMins: 20, price: 40.00, clinicId: 6 },
        })
    );

    console.log(`Created ${services.length} services`);

    // Seed Doctors
    console.log('Seeding doctors...');
    const doctors = await Promise.all([
        prisma.doctor.upsert({
            where: { id: 1 },
            update: {},
            create: { name: 'Dr. Ahmed Hassan', clinicId: 1 },
        }),
        prisma.doctor.upsert({
            where: { id: 2 },
            update: {},
            create: { name: 'Dr. Sarah Mohamed', clinicId: 1 },
        }),
        prisma.doctor.upsert({
            where: { id: 3 },
            update: {},
            create: { name: 'Dr. Omar Ali', clinicId: 2 },
        }),
        prisma.doctor.upsert({
            where: { id: 4 },
            update: {},
            create: { name: 'Dr. Fatima Ibrahim', clinicId: 3 },
        }),
        prisma.doctor.upsert({
            where: { id: 5 },
            update: {},
            create: { name: 'Dr. Khaled Mahmoud', clinicId: 4 },
        }),
        prisma.doctor.upsert({
            where: { id: 6 },
            update: {},
            create: { name: 'Dr. Nour Youssef', clinicId: 5 },
        }),
        prisma.doctor.upsert({
            where: { id: 7 },
            update: {},
            create: { name: 'Dr. Layla Kamal', clinicId: 6 },
        }),
    ]);
    console.log(`Created ${doctors.length} doctors`);

    // Seed Doctor Schedules (Monday to Friday, 9 AM to 5 PM)
    console.log('Seeding doctor schedules...');
    const schedules = [];

    for (const doctor of doctors) {
        // Monday to Friday (1-5)
        for (let day = 1; day <= 5; day++) {
            schedules.push(
                await prisma.schedule.create({
                    data: {
                        doctorId: doctor.id,
                        dayOfWeek: day,
                        startTime: new Date('1970-01-01T09:00:00Z'),
                        endTime: new Date('1970-01-01T17:00:00Z'),
                    },
                })
            );
        }
    }
    console.log(`Created ${schedules.length} doctor schedules`);

    console.log('Database seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
