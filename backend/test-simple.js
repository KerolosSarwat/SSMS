const axios = require('axios');

async function testSimpleEndpoint() {
    try {
        console.log('🧪 Testing simple endpoint...\n');

        // Test the root endpoint
        const response = await axios.get('http://localhost:3000/');
        console.log('✅ Root endpoint works:', response.data);

        // Test HMS beds endpoint
        const bedsResponse = await axios.get('http://localhost:3000/api/hms/beds');
        console.log('✅ HMS beds endpoint works:', bedsResponse.data.length, 'beds found');

        // Test the doctor revenue endpoint
        try {
            const revenueResponse = await axios.get('http://localhost:3000/api/hms/reports/doctor-revenue');
            console.log('✅ Doctor revenue endpoint works');
        } catch (error) {
            console.log('❌ Doctor revenue endpoint failed:', error.response?.status);
        }

    } catch (error) {
        console.error('❌ Test Failed:', error.message);
    }
}

testSimpleEndpoint();
