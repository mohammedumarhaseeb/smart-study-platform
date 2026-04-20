import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Course from './models/Course.js';
import Module from './models/Module.js';
import Assignment from './models/Assignment.js';
import StudySession from './models/StudySession.js';
import AcademicMark from './models/AcademicMarks.js';
import Goal from './models/Goal.js';
import Badge from './models/Badge.js';

dotenv.config();

const simulate = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        // Find Target Student
        const student = await User.findOne({ email: 'pandem.saipriyareddy@gmail.com' });
        if (!student) {
            console.error("Target student (pandem.saipriyareddy@gmail.com) not found. Please log in once from the frontend to create the account and re-run this script.");
            process.exit(1);
        }
        
        // Ensure faculty exists
        let faculty = await User.findOne({ email: 'sim_faculty@smart.study' });
        if (!faculty) {
            faculty = await User.create({ name: 'Professor Simulation', email: 'sim_faculty@smart.study', password: 'password123', role: 'faculty' });
        }

        console.log(`Injecting specialized realtime graph data for ${student.name}...`);

        // Clean old mocked data for this user to prevent clutter
        await StudySession.deleteMany({ user: student._id });
        await AcademicMark.deleteMany({ user: student._id });
        await Goal.deleteMany({ user: student._id });
        await Badge.deleteMany({ user: student._id });
        await Course.deleteMany({ title: /Simulated/ });
        await Assignment.deleteMany({ studentId: student._id });

        // 1. Courses & Assignments
        const course1 = await Course.create({ title: 'Simulated Advanced Data Structures', description: 'Mastering Trees and Graphs', createdBy: faculty._id, approvalStatus: 'Approved', assignedStudents: [student._id] });
        const course2 = await Course.create({ title: 'Simulated System Design', description: 'Scalable cloud architectures', createdBy: faculty._id, approvalStatus: 'Approved', assignedStudents: [student._id] });
        
        const module1 = await Module.create({ title: 'Graph Traversal Algorithms', courseId: course1._id, contentType: 'video', contentUrl: 'https://youtube.com', createdBy: faculty._id, order: 1 });
        const module2 = await Module.create({ title: 'CAP Theorem Basics', courseId: course2._id, contentType: 'document', contentUrl: 'https://example.com', createdBy: faculty._id, order: 1 });
        
        await Assignment.create({ studentId: student._id, courseId: course1._id, moduleId: module1._id, facultyId: faculty._id, status: 'Not Started', deadline: new Date(Date.now() + 86400000) });
        await Assignment.create({ studentId: student._id, courseId: course2._id, moduleId: module2._id, facultyId: faculty._id, status: 'In Progress', deadline: new Date(Date.now() + 172800000) });

        // 2. Study Sessions (Past 10 days) to populate Effective Study Time, Avg Productivity
        const sessions = [];
        const activityTypes = ['Reading', 'Coding', 'Revision'];
        for(let i=0; i<30; i++) {
             // Spread dates out over the last 15 days to create a solid streak
            const daysAgo = Math.floor(i / 2);
            const date = new Date(Date.now() - (daysAgo * 24 * 60 * 60 * 1000));
            
            const studyDuration = Math.floor(Math.random() * 60) + 30;
            const startTime = new Date(date);
            const endTime = new Date(date.getTime() + studyDuration * 60000);

            sessions.push({
                student: student._id,
                subject: i % 2 === 0 ? 'Data Structures' : (i % 3 === 0 ? 'Maths' : 'System Design'),
                category: i % 2 === 0 ? 'Interview' : 'Core',
                activityType: activityTypes[i % 3],
                studyDuration: studyDuration, // 30-90 mins
                startTime,
                endTime,
                focusLevel: Math.random() > 0.8 ? 2 : (Math.floor(Math.random() * 2) + 4), // Mix of high and low focus
                notes: 'Reviewed module content and practiced problems.',
                date,
            });
        }
        // Force one recent bad focus to trigger the AI risk warning
        sessions.push({ student: student._id, subject: 'Calculus', category: 'Core', studyDuration: 45, focusLevel: 1.5, notes: 'Distracted, kept checking phone', date: new Date() });
        
        await StudySession.insertMany(sessions);

        // 3. Academic Marks to populate 'Advanced AI Insights' Weak/Strong charts
        await AcademicMark.create({ student: student._id, subject: 'Data Structures',  totalMarks: 100, marksObtained: 88, semester: 3 });
        await AcademicMark.create({ student: student._id, subject: 'System Design',  totalMarks: 100, marksObtained: 95, semester: 3 });
        await AcademicMark.create({ student: student._id, subject: 'Calculus',  totalMarks: 100, marksObtained: 42, semester: 3 }); // Low score to trigger AI Weak Subject detection

        // 4. Goals & Gamification (Active Goals / Badges)
        await Goal.create({ user: student._id, title: 'Master Tree Traversal', type: 'subject', targetValue: 15, currentValue: 8, status: 'active', deadline: new Date(Date.now() + 86400000 * 7) });
        await Goal.create({ user: student._id, title: 'Complete Cloud Architecture PDF', type: 'weekly', targetValue: 1, currentValue: 0, status: 'active', deadline: new Date(Date.now() + 86400000 * 3) });

        await Badge.create({ user: student._id, name: 'Consistency King', description: '5 day study streak', icon: 'BrainCircuit' });
        await Badge.create({ user: student._id, name: 'Deep Focus Master', description: 'Maintained focus over 2 hours', icon: 'Target' });
        await Badge.create({ user: student._id, name: 'Night Owl', description: 'Studied past midnight', icon: 'Moon' });

        console.log("\n================================================");
        console.log("🚀 Realtime Data Injection Complete!");
        console.log("Please refresh the student dashboard (http://localhost:3000/student-dashboard)");
        console.log("You should instantly see: ");
        console.log(" - Full Activity Bars & Analytics Graphs");
        console.log(" - Updated Placement Readiness Scores");
        console.log(" - Gamification Badges & Progress rings");
        console.log(" - Highly targeted AI Study Advice!");
        console.log("================================================\n");
        process.exit(0);

    } catch (err) {
        console.error("Simulation crashed:", err);
        process.exit(1);
    }
}

simulate();
