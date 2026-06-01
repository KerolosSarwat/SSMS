const axios = require('axios');

async function testRevenueAPI() {
    try {
        console.log('🧪 Testing doctor revenue API...\n');

        // Test the main endpoint
        const response = await axios.get('http://localhost:3000/api/hms/reports/doctor-revenue', {
            params: {
                startDate: '2024-01-01',
                endDate: '2024-12-31'
            },
            headers: {
                'Authorization': 'Bearer fake-token-for-testing'
            }
        });

        console.log('✅ API Response:');
        console.log(JSON.stringify(response.data, null, 2));

        console.log('\n📊 Summary:');
        console.log(`- Number of doctors with revenue: ${response.data.length}`);
        
        response.data.forEach(doctor => {
            console.log(`- Dr. ${doctor.doctorName}: ${doctor.totalDoctorEarnings} EGP from ${doctor.totalServices} services`);
        });

    } catch (error) {
        console.error('❌ API Test Failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Message:', error.message);
        }
    }
}

testRevenueAPI();
