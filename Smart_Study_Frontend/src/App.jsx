import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import CourseCreation from './pages/CourseCreation';
import ModuleCreation from './pages/ModuleCreation';
import CourseAssignment from './pages/CourseAssignment';
import ModuleAssignment from './pages/ModuleAssignment';
import QuizCreation from './pages/QuizCreation';
import FacultyQuizAnalytics from './pages/FacultyQuizAnalytics';
import StudentCourses from './pages/StudentCourses';
import CourseView from './pages/CourseView';
import QuizView from './pages/QuizView';
import StudentModuleContentView from './pages/StudentModuleContentView';
import StudentResultsView from './pages/StudentResultsView';
import StudentTimetable from './pages/StudentTimetable';
import StudentProgressView from './pages/StudentProgressView';
import StudentViewMode from './pages/StudentViewMode';
import FacultyNotes from './pages/FacultyNotes';
import ClassroomDashboard from './pages/ClassroomDashboard';


function App() {
  return (
    <Router>
      <div className="min-h-screen bg-transparent flex flex-col transition-colors duration-500">
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/faculty-dashboard" element={<FacultyDashboard />} />

            {/* Faculty Routes */}
            <Route path="/faculty/courses" element={<CourseCreation />} />
            <Route path="/faculty/courses/:courseId/modules" element={<ModuleCreation />} />
            <Route path="/faculty/courses/:courseId/assign" element={<CourseAssignment />} />
            <Route path="/faculty/assign-module" element={<ModuleAssignment />} />
            <Route path="/faculty/modules/:moduleId/quiz" element={<QuizCreation />} />
            <Route path="/faculty/modules/:moduleId/analytics" element={<FacultyQuizAnalytics />} />
            <Route path="/faculty/student/:studentId" element={<StudentProgressView />} />
            <Route path="/faculty/student-view/:studentId" element={<StudentViewMode />} />
            <Route path="/faculty/notes" element={<FacultyNotes />} />

            {/* Student Routes */}
            <Route path="/student/courses" element={<StudentCourses />} />
            <Route path="/student/courses/:courseId" element={<CourseView />} />
            <Route path="/student/courses/:courseId/modules/:moduleId" element={<StudentModuleContentView />} />
            <Route path="/student/modules/:moduleId/take-quiz" element={<QuizView />} />
            <Route path="/student/results" element={<StudentResultsView />} />
            <Route path="/student/timetable" element={<StudentTimetable />} />
            <Route path="/classroom-dashboard" element={<ClassroomDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
