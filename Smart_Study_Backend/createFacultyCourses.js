import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import User from './models/User.js';
import Course from './models/Course.js';
import Module from './models/Module.js';
import Quiz from './models/Quiz.js';

dotenv.config();

const createCourses = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Ensure the Faculty user exists
        const email = 'pandem.saipriyaredd@gmail.com'; // Note: missed the 'y' as per user request
        const plainPassword = '0099887766';
        
        let faculty = await User.findOne({ email });
        if (!faculty) {
            console.log(`Creating Faculty user: ${email}`);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(plainPassword, salt);
            
            faculty = await User.create({
                name: 'Sai Priya Reddy (Faculty)',
                email,
                password: hashedPassword,
                role: 'faculty',
                isVerified: true
            });
        } else {
            console.log(`Faculty user ${email} already exists. Updating password to 0099887766`);
            const salt = await bcrypt.genSalt(10);
            faculty.password = await bcrypt.hash(plainPassword, salt);
            faculty.role = 'faculty';
            await faculty.save();
        }

        // Clean up old runs (optional but safe for idempotency)
        await Course.deleteMany({ createdBy: faculty._id });
        await Module.deleteMany({ createdBy: faculty._id });
        await Quiz.deleteMany({ createdBy: faculty._id });

        const deadline = new Date();
        deadline.setDate(deadline.getDate() + 30); // 30 days from now

        // ==========================================
        // 2. Create JAVA Course
        // ==========================================
        console.log('Creating Java Course...');
        const javaCourse = await Course.create({
            title: 'Complete Java Mastery',
            description: 'Learn Java from scratch to advanced concepts including OOPs, Collections, and Multithreading.',
            createdBy: faculty._id,
            approvalStatus: 'Approved',
            deadline,
            visibility: true
        });

        // Java Modules
        const javaMod1 = await Module.create({
            title: 'Java Fundamentals & OOPs',
            courseId: javaCourse._id,
            contentType: 'video',
            contentUrl: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
            createdBy: faculty._id,
            order: 1
        });

        const javaMod2 = await Module.create({
            title: 'Java Collections Framework',
            courseId: javaCourse._id,
            contentType: 'video',
            contentUrl: 'https://www.youtube.com/watch?v=viZWJqKzDqw',
            createdBy: faculty._id,
            order: 2
        });

        // Java Quiz
        await Quiz.create({
            title: 'Java Fundamentals Assessment',
            moduleId: javaMod1._id,
            createdBy: faculty._id,
            questions: [
                { questionText: 'What is the size of "int" in Java?', options: ['16-bit', '32-bit', '64-bit', '8-bit'], correctAnswer: '32-bit' },
                { questionText: 'Which keyword is used for inheritance in Java?', options: ['implements', 'extends', 'inherits', 'super'], correctAnswer: 'extends' },
                { questionText: 'Can we execute a program without a main() method in Java 7+?', options: ['Yes', 'No', 'Sometimes', 'Only in applets'], correctAnswer: 'No' },
                { questionText: 'Which memory is used to store objects in Java?', options: ['Stack', 'Heap', 'Program Counter', 'Registers'], correctAnswer: 'Heap' },
                { questionText: 'Which of the following is not an OOPS concept?', options: ['Polymorphism', 'Inheritance', 'Compilation', 'Encapsulation'], correctAnswer: 'Compilation' }
            ],
            passingPercentage: 60
        });

        // ==========================================
        // 3. Create PYTHON Course
        // ==========================================
        console.log('Creating Python Course...');
        const pyCourse = await Course.create({
            title: 'Python for Data Science',
            description: 'Master Python programming, Pandas, NumPy, and basic data visualization algorithms.',
            createdBy: faculty._id,
            approvalStatus: 'Approved',
            deadline,
            visibility: true
        });

        // Python Modules
        const pyMod1 = await Module.create({
            title: 'Python Basics & Data Structures',
            courseId: pyCourse._id,
            contentType: 'video',
            contentUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
            createdBy: faculty._id,
            order: 1
        });

        const pyMod2 = await Module.create({
            title: 'Data Analysis with Pandas',
            courseId: pyCourse._id,
            contentType: 'video',
            contentUrl: 'https://www.youtube.com/watch?v=vmEHCJofslg',
            createdBy: faculty._id,
            order: 2
        });

        // Python Quiz
        await Quiz.create({
            title: 'Python Data Structures Quiz',
            moduleId: pyMod1._id,
            createdBy: faculty._id,
            questions: [
                { questionText: 'Which of the following is an immutable data type in Python?', options: ['List', 'Dictionary', 'Set', 'Tuple'], correctAnswer: 'Tuple' },
                { questionText: 'What is the output of print(2 ** 3)?', options: ['6', '8', '9', 'Error'], correctAnswer: '8' },
                { questionText: 'Which keyword is used to create a function in Python?', options: ['function', 'def', 'fun', 'define'], correctAnswer: 'def' },
                { questionText: 'How do you insert an element at a specific index in a list?', options: ['list.append()', 'list.add()', 'list.insert()', 'list.push()'], correctAnswer: 'list.insert()' },
                { questionText: 'What does the len() function do?', options: ['Returns memory size', 'Returns the number of items', 'Converts to string', 'Deletes an item'], correctAnswer: 'Returns the number of items' }
            ],
            passingPercentage: 60
        });

        console.log('================================================');
        console.log('✅ Successfully created Faculty and Courses!');
        console.log('Faculty Login:');
        console.log('Email:', email);
        console.log('Password:', plainPassword);
        console.log('Courses Added: Java, Python (with modules, YT links & 5Q Quizzes)');
        console.log('================================================');

        process.exit();
    } catch (error) {
        console.error('Error creating courses:', error);
        process.exit(1);
    }
};

createCourses();
