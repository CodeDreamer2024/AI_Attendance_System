import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Students from "./pages/Students.jsx";
import StudentHistory from "./pages/StudentHistory.jsx";
import RegisterStudent from "./pages/RegisterStudent.jsx";
import MarkAttendance from "./pages/MarkAttendance.jsx";
import AttendanceReport from "./pages/AttendanceReport.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/students/:id" element={<StudentHistory />} />
        <Route path="/register" element={<RegisterStudent />} />
        <Route path="/mark-attendance" element={<MarkAttendance />} />
        <Route path="/attendance" element={<AttendanceReport />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}