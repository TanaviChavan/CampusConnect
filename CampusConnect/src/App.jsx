import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Attendance from './pages/Attendance.jsx';
import Marks from './pages/Marks.jsx';
import StudyMaterials from './pages/StudyMaterials.jsx';
import Fees from './pages/Fees.jsx';
import Timetable from './pages/Timetable.jsx';
import LeaveRequests from './pages/LeaveRequests.jsx';
import Feedback from './pages/Feedback.jsx';
import AssignMarks from './pages/AssignMarks.jsx';
import Announcements from './pages/Announcements.jsx';
import UserManagement from './pages/UserManagement.jsx';

function App() {
  return (
    <Router>
      <Helmet>
        <title>CampusConnect</title>
        <meta name="description" content="The Future of Campus Management" />
      </Helmet>
      <div className="font-body antialiased">
        <FirebaseClientProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/attendance" element={<Attendance />} />
            <Route path="/dashboard/marks" element={<Marks />} />
            <Route path="/dashboard/study-materials" element={<StudyMaterials />} />
            <Route path="/dashboard/fees" element={<Fees />} />
            <Route path="/dashboard/timetable" element={<Timetable />} />
            <Route path="/dashboard/leave-requests" element={<LeaveRequests />} />
            <Route path="/dashboard/feedback" element={<Feedback />} />
            <Route path="/dashboard/assign-marks" element={<AssignMarks />} />
            <Route path="/dashboard/announcements" element={<Announcements />} />
            <Route path="/dashboard/admin/user-management" element={<UserManagement />} />
            {/* Add other routes here as needed */}
          </Routes>
        </FirebaseClientProvider>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;
