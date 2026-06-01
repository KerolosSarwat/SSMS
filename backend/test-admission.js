const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function testAdmissionCreation() {
    try {
        console.log('🧪 Testing admission creation...\n');

        // 1. Login to get JWT token
        console.log('1. Logging in...');
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
            username: 'testuser',
            password: 'password123'
        });
        
        const token = loginResponse.data.token;
        console.log('   ✅ Login successful');
        console.log(`   📝 Token: ${token.substring(0, 50)}...`);

        // Set up authorization header
        const authHeaders = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // 2. Check if we have required data (doctors, beds, etc.)
        console.log('\n2. Checking required data...');
        
        // Check doctors
        const doctorsResponse = await axios.get(`${API_BASE}/doctors`, { headers: authHeaders });
        const doctors = doctorsResponse.data;
        console.log(`   Found ${doctors.length} doctors`);
        
        if (doctors.length === 0) {
            console.log('   ⚠️  No doctors found. Creating a test doctor...');
            const doctorResponse = await axios.post(`${API_BASE}/doctors`, {
                name: 'Dr. Test Doctor',
                clinicId: 1, // Assuming clinic ID 1 exists
                specialization: 'General Practice'
            }, { headers: authHeaders });
            console.log(`   ✅ Created test doctor: ID ${doctorResponse.data.id}`);
        }

        // Check beds
        const bedsResponse = await axios.get(`${API_BASE}/hms/beds`, { headers: authHeaders });
        const beds = bedsResponse.data;
        console.log(`   Found ${beds.length} beds`);

        if (beds.length === 0) {
            console.log('   ⚠️  No beds found. Creating a test bed...');
            const bedResponse = await axios.post(`${API_BASE}/hms/beds`, {
                ward: 'General',
                roomNumber: '101',
                bedLabel: 'A'
            }, { headers: authHeaders });
            console.log(`   ✅ Created test bed: ID ${bedResponse.data.id}`);
        }

        // 3. Create a test admission
        console.log('\n3. Creating test admission...');
        
        // Get fresh data
        const freshDoctors = await axios.get(`${API_BASE}/doctors`, { headers: authHeaders });
        const freshBeds = await axios.get(`${API_BASE}/hms/beds`, { headers: authHeaders });
        
        const admissionData = {
            patientName: 'John Doe',
            patientPhone: '1234567890',
            admissionType: 'WARD',
            billingMode: 'CASH',
            doctorId: freshDoctors.data[0].id,
            bedId: freshBeds.data[0].id,
            nightlyRate: 500,
            depositAmount: 1000,
            depositMethod: 'CASH'
        };

        console.log('   📝 Admission data:', JSON.stringify(admissionData, null, 2));

        const admissionResponse = await axios.post(`${API_BASE}/hms/admissions`, admissionData, { headers: authHeaders });
        
        console.log('   ✅ Admission created successfully!');
        console.log(`   📋 Admission Number: ${admissionResponse.data.admissionNumber}`);
        console.log(`   🆔 Admission ID: ${admissionResponse.data.id}`);

        // 4. Test service charge creation
        console.log('\n4. Testing service charge creation...');
        
        // First create a service
        const serviceResponse = await axios.post(`${API_BASE}/hms/services`, {
            name: 'Test Consultation',
            category: 'SERVICE',
            basePrice: 300
        }, { headers: authHeaders });
        
        console.log(`   ✅ Created test service: ID ${serviceResponse.data.id}`);

        // Create a doctor revenue rule
        const ruleResponse = await axios.post(`${API_BASE}/hms/services/${serviceResponse.data.id}/rules`, {
            doctorId: freshDoctors.data[0].id,
            revenueType: 'PERCENTAGE',
            amount: 30
        }, { headers: authHeaders });
        
        console.log(`   ✅ Created revenue rule: 30% for Dr. ${freshDoctors.data[0].name}`);

        // Create a service charge
        const chargeData = {
            hmsServiceId: serviceResponse.data.id,
            performerDoctorId: freshDoctors.data[0].id,
            quantity: 1,
            notes: 'Test charge'
        };

        const chargeResponse = await axios.post(
            `${API_BASE}/hms/admissions/${admissionResponse.data.id}/charges`, 
            chargeData, 
            { headers: authHeaders }
        );

        console.log('   ✅ Service charge created successfully!');
        console.log(`   💰 Amount: EGP ${chargeResponse.data.amount}`);
        console.log(`   👨‍⚕️ Doctor Revenue: EGP ${chargeResponse.data.doctorRevenueAmount}`);

        console.log('\n🎉 All tests passed! The system is working correctly.');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
        if (error.response?.status === 401) {
            console.log('💡 Hint: Check your login credentials');
        }
        if (error.response?.status === 403) {
            console.log('💡 Hint: Check user permissions');
        }
        if (error.response?.status === 400) {
            console.log('💡 Hint: Check request data format');
        }
    }
}

testAdmissionCreation();
