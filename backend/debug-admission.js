const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugAdmissionIssue() {
    try {
        console.log('🔍 Debugging admission creation issue...\n');

        // 1. Check if users table exists and has data
        console.log('1. Checking users table...');
        const userCount = await prisma.user.count();
        console.log(`   Total users in database: ${userCount}`);

        if (userCount > 0) {
            const users = await prisma.user.findMany({
                select: {
                    id: true,
                    username: true,
                    role: true,
                    createdAt: true
                },
                orderBy: { id: 'asc' },
                take: 5
            });
            console.log('   Recent users:');
            users.forEach(user => {
                console.log(`     - ID: ${user.id}, Username: ${user.username}, Role: ${user.role}`);
            });
        } else {
            console.log('   ❌ No users found in database!');
            console.log('   💡 You need to create at least one user first.');
        }

        // 2. Check database connection
        console.log('\n2. Testing database connection...');
        const result = await prisma.$queryRaw`SELECT 1 as test`;
        console.log('   ✅ Database connection successful');

        // 3. Check if required tables exist
        console.log('\n3. Checking required tables...');
        const tables = await prisma.$queryRaw`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('users', 'hms_admissions', 'patients', 'doctors')
            ORDER BY table_name
        `;
        console.log('   Tables found:', tables.map(t => t.table_name));

        // 4. Create a test user if none exist
        if (userCount === 0) {
            console.log('\n4. Creating a test user...');
            try {
                const bcrypt = require('bcrypt');
                const hashedPassword = await bcrypt.hash('password123', 10);
                
                const testUser = await prisma.user.create({
                    data: {
                        username: 'testuser',
                        passwordHash: hashedPassword,
                        role: 'ADMINISTRATOR'
                    }
                });
                console.log(`   ✅ Created test user: ID ${testUser.id}, Username: ${testUser.username}`);
                console.log('   📝 You can now login with: username="testuser", password="password123"');
            } catch (error) {
                console.log('   ❌ Error creating test user:', error.message);
            }
        }

        console.log('\n✅ Debug completed!');
        console.log('\n📋 Next steps:');
        if (userCount === 0) {
            console.log('   1. Login with the test user credentials');
            console.log('   2. Get the JWT token from the login response');
            console.log('   3. Use that token when creating admissions');
        } else {
            console.log('   1. Make sure you are logged in with a valid user');
            console.log('   2. Check that the JWT token contains a valid user ID');
            console.log('   3. Verify the user ID exists in the database');
        }

    } catch (error) {
        console.error('❌ Debug error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

debugAdmissionIssue();
