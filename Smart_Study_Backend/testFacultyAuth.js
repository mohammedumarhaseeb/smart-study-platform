import axios from 'axios';

async function test() {
    try {
        const email = `faculty_${Date.now()}@smart.study`;
        console.log('Registering faculty...', email);
        const res = await axios.post('http://localhost:5000/api/auth/register', {
            name: 'Faculty Test',
            email,
            password: 'password123',
            role: 'faculty',
            additionalData: { department: 'Physics' }
        });
        console.log('Reg Result:', res.data);

        console.log('Logging in...');
        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            email, password: 'password123'
        });
        console.log('Login Result:', loginRes.data);
    } catch (e) {
        console.error('Error:', e.response?.data || e.message);
    }
}
test();
