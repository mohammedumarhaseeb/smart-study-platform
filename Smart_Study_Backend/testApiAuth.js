import axios from 'axios';

const testAPIAuth = async () => {
    try {
        const email = `api_test_${Date.now()}@smart.study`;
        const password = 'password123';

        console.log(`--- Registering via API ---`);
        const regRes = await axios.post('http://localhost:5000/api/auth/register', {
            name: 'API Test',
            email,
            password,
            role: 'student',
            additionalData: { branch: 'CSE', academicYear: 1 }
        });
        console.log('Registration Success:', regRes.data.email);

        console.log(`\n--- Logging in via API ---`);
        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            email,
            password
        });
        console.log('Login Success:', loginRes.data.email);

    } catch (error) {
        console.error('API Error:', error.response?.data || error.message);
    }
};

testAPIAuth();
