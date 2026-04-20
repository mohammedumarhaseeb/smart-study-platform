import axios from 'axios';

const email = 'habeebramareddy@gmail.com';
const password = '0099887766';
const baseUrl = 'http://localhost:5000/api';

const createCourses = async () => {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${baseUrl}/auth/login`, { email, password });
        const token = loginRes.data.token;
        const config = { headers: { Authorization: `Bearer ${token}` } };
        console.log('Logged in successfully!');

        // 1. OOPS through Java
        console.log('Creating Course 1: OOPS through Java...');
        const course1Data = {
            title: 'OOPS through Java',
            description: 'A comprehensive and professional course on Object-Oriented Programming (OOP) using Java. This course covers abstraction, encapsulation, inheritance, and polymorphism in depth, with real-world examples and practical code implementations designed to prepare you for software engineering roles. It includes video lectures and extensive quizzes to test your understanding.',
        };
        const course1Res = await axios.post(`${baseUrl}/courses`, course1Data, config);
        const course1 = course1Res.data;
        console.log(`Created Course 1: ${course1._id}`);

        console.log('Creating Module for Course 1...');
        const module1Data = {
            title: 'Introduction to Java OOP',
            description: 'Dive into the core pillars of Object-Oriented Programming using Java.',
            content: 'In this module, we will explore classes, objects, constructors, and the four main principles of OOP (Encapsulation, Abstraction, Inheritance, and Polymorphism). Please watch the video carefully as the quiz is based on these concepts.',
            videoUrl: 'https://www.youtube.com/watch?v=bSrm9RXwBaI', 
            order: 1
        };
        const module1Res = await axios.post(`${baseUrl}/modules/${course1._id}/modules`, module1Data, config);
        const module1 = module1Res.data;
        console.log(`Created Module 1: ${module1._id}`);

        console.log('Creating Quiz for Course 1...');
        const quiz1Data = {
            title: 'OOP Concepts in Java',
            passingPercentage: 60,
            questions: [
                { questionText: "Which of the following is not a concept of OOP?", options: ["Encapsulation", "Polymorphism", "Compilation", "Inheritance"], correctAnswer: "Compilation", explanation: "Compilation is briefly a step to translate code, not an OOP concept." },
                { questionText: "Which concept allows a class to inherit properties from another class?", options: ["Abstraction", "Inheritance", "Polymorphism", "Encapsulation"], correctAnswer: "Inheritance", explanation: "Inheritance allows reuse of properties and methods from a parent class." },
                { questionText: "What helps with hiding internal state of an object and requiring all interaction to be performed through an object's methods?", options: ["Inheritance", "Data Hiding", "Encapsulation", "Polymorphism"], correctAnswer: "Encapsulation", explanation: "Encapsulation bundles data with the methods that operate on that data." },
                { questionText: "Which keyword is used to inherit a class in Java?", options: ["implements", "extends", "inherits", "super"], correctAnswer: "extends", explanation: "'extends' is used for class inheritance in Java." },
                { questionText: "Can a class implement multiple interfaces in Java?", options: ["Yes", "No", "Only abstract classes can", "Only if methods have bodies"], correctAnswer: "Yes", explanation: "Java supports multiple inheritance through interfaces." },
                { questionText: "What is method overloading?", options: ["Same method name, different return type", "Same method name, same parameters", "Same method name, different parameters", "Different method names, same parameters"], correctAnswer: "Same method name, different parameters", explanation: "Overloading occurs when methods share a name but differ in parameters." },
                { questionText: "Which variable is shared among all instances of a class?", options: ["Local variable", "Instance variable", "Static variable", "Final variable"], correctAnswer: "Static variable", explanation: "Static variables belong to the class, not instance." },
                { questionText: "What is an abstract class in Java?", options: ["A class that cannot be inherited", "A class that cannot be instantiated", "A class with only private methods", "A class without any variables"], correctAnswer: "A class that cannot be instantiated", explanation: "Abstract classes are meant to be subclassed safely and cannot be instantiated." },
                { questionText: "Which of these is used to call a parent class constructor?", options: ["this()", "parent()", "super()", "base()"], correctAnswer: "super()", explanation: "super() calls the parent class constructor in Java." },
                { questionText: "Identify the OOP principle shown when a method behaves differently based on the object calling it.", options: ["Polymorphism", "Encapsulation", "Abstraction", "Inheritance"], correctAnswer: "Polymorphism", explanation: "Polymorphism literally means 'many forms'." }
            ]
        };
        await axios.post(`${baseUrl}/quizzes/${module1._id}/quiz`, quiz1Data, config);
        console.log('Created Quiz 1');

        // 2. Software Engineering
        console.log('Creating Course 2: Software Engineering...');
        const course2Data = {
            title: 'Software engineering',
            description: 'A deep dive into the principles, methodologies, and practices of modern Software Engineering. Learn about the SDLC, Agile methodologies, requirements gathering, system design, testing strategies, and project management to build robust software systems. This course aims to bridge the gap between academic theory and industry practices.',
        };
        const course2Res = await axios.post(`${baseUrl}/courses`, course2Data, config);
        const course2 = course2Res.data;
        console.log(`Created Course 2: ${course2._id}`);

        console.log('Creating Module for Course 2...');
        const module2Data = {
            title: 'Software Development Life Cycle',
            description: 'Understanding the phases of building software.',
            content: 'From requirements engineering to deployment and maintenance, explore the full lifecycle of software products. We will focus specifically on Agile methodologies and Scrum.',
            videoUrl: 'https://www.youtube.com/watch?v=sO8ZO1b-vF0', 
            order: 1
        };
        const module2Res = await axios.post(`${baseUrl}/modules/${course2._id}/modules`, module2Data, config);
        const module2 = module2Res.data;
        console.log(`Created Module 2: ${module2._id}`);

        console.log('Creating Quiz for Course 2...');
        const quiz2Data = {
            title: 'SDLC and Agile Methodologies',
            passingPercentage: 60,
            questions: [
                { questionText: "What does SDLC stand for?", options: ["Software Design Life Cycle", "System Development Life Cycle", "Software Development Life Cycle", "System Design Life Cycle"], correctAnswer: "Software Development Life Cycle", explanation: "SDLC describes the structured process of developing software." },
                { questionText: "Which model is known as a linear-sequential life cycle model?", options: ["Waterfall", "Agile", "Spiral", "RAD"], correctAnswer: "Waterfall", explanation: "Waterfall is sequential and linear." },
                { questionText: "Which phase of SDLC involves creating the architecture of the software?", options: ["Design", "Requirement gathering", "Development", "Testing"], correctAnswer: "Design", explanation: "The design phase transforms requirements into suitable architecture." },
                { questionText: "What is the primary characteristic of Agile methodologies?", options: ["Heavy documentation", "Iterative and incremental development", "Strict sequential phases", "Upfront requirements gathering only"], correctAnswer: "Iterative and incremental development", explanation: "Agile focuses on iterating repeatedly and delivering increments." },
                { questionText: "In Scrum, what is a Sprint?", options: ["A running race", "A daily meeting", "A time-boxed iteration", "A product backlog item"], correctAnswer: "A time-boxed iteration", explanation: "A sprint is a short, time-boxed period to complete a set amount of work." },
                { questionText: "What is the role of a Product Owner in Scrum?", options: ["Writing code", "Managing the development team", "Prioritizing the Product Backlog", "Testing the software"], correctAnswer: "Prioritizing the Product Backlog", explanation: "The product owner maximizes the value of the product via the backlog." },
                { questionText: "What type of testing is performed by actual users in their environment before final release?", options: ["Unit Testing", "Integration Testing", "Alpha Testing", "Beta Testing"], correctAnswer: "Beta Testing", explanation: "Beta testing is done by users outside the development team." },
                { questionText: "Which metric measures the number of defects found by a user after release?", options: ["Defect Density", "Defect Leakage", "Code Coverage", "Test Effectiveness"], correctAnswer: "Defect Leakage", explanation: "Defect leakage indicates defects that slipped into production." },
                { questionText: "What is continuous integration (CI)?", options: ["Merging code copies to a shared mainline several times a day", "Releasing software every day", "Continuously talking to stakeholders", "Skipping the testing phase for faster delivery"], correctAnswer: "Merging code copies to a shared mainline several times a day", explanation: "CI ensures code is regularly merged and tested." },
                { questionText: "The process of modifying software after delivery to correct faults is called:", options: ["Preventive Maintenance", "Adaptive Maintenance", "Corrective Maintenance", "Perfective Maintenance"], correctAnswer: "Corrective Maintenance", explanation: "Corrective maintenance actively fixes bugs post-release." }
            ]
        };
        await axios.post(`${baseUrl}/quizzes/${module2._id}/quiz`, quiz2Data, config);
        console.log('Created Quiz 2');

        console.log('All Done successfully!');
    } catch (err) {
        if (err.response) {
            console.error('Error Response:', err.response.data);
        } else {
            console.error('Error:', err.message);
        }
    }
};

createCourses();
