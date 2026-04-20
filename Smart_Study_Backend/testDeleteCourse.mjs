import axios from 'axios';

const email = 'habeebramareddy@gmail.com';
const password = '0099887766';
const baseUrl = 'http://localhost:5000/api';

const testDelete = async () => {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${baseUrl}/auth/login`, { email, password });
        const token = loginRes.data.token;
        const config = { headers: { Authorization: `Bearer ${token}` } };
        console.log('Logged in successfully!');

        const coursesRes = await axios.get(`${baseUrl}/courses`, config);
        const courses = coursesRes.data;
        if (courses.length === 0) {
            console.log('No courses found to delete.');
            return;
        }

        const courseToDelete = courses[0];
        console.log(`Attempting to delete course: ${courseToDelete.title} (${courseToDelete._id})`);

        const deleteRes = await axios.delete(`${baseUrl}/courses/${courseToDelete._id}`, config);
        console.log('Delete successful:', deleteRes.data);

    } catch (err) {
        if (err.response) {
            console.error('Error Response:', err.response.data);
        } else {
            console.error('Error:', err.message);
        }
    }
};

testDelete();
