import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStudents, getAttendanceByDate } from "../api.js";

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Dashboard() {
  const [totalStudents, setTotalStudents] = useState(0);
  const [todayRecords, setTodayRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [studentsResponse, attendanceResponse] =
          await Promise.all([
            getStudents(),
            getAttendanceByDate(today()),
          ]);

        setTotalStudents(
          (studentsResponse.data.students || []).length
        );

        setTodayRecords(
          attendanceResponse.data.attendance || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const present = todayRecords.length;
  const absent = Math.max(totalStudents - present, 0);

  if (loading) {
    return <p className="muted">Loading dashboard...</p>;
  }

  return (
    <div>
      <h1>Dashboard</h1>

      {error && <p className="msg error">{error}</p>}

      <div className="stats">
        <div className="card stat">
          <span>{totalStudents}</span>
          Total Students
        </div>

        <div className="card stat green">
          <span>{present}</span>
          Present Today
        </div>

        <div className="card stat red">
          <span>{absent}</span>
          Absent Today
        </div>
      </div>

      <div className="card">
        <h3>Quick Actions</h3>

        <div className="actions">
          <Link className="btn" to="/register">
            Register Student
          </Link>

          <Link className="btn" to="/mark-attendance">
            Mark Attendance
          </Link>

          <Link className="btn secondary" to="/attendance">
            View Reports
          </Link>
        </div>
      </div>

      <div className="card">
        <h3>Today's Attendance</h3>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {todayRecords.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty">
                    No attendance marked today.
                  </td>
                </tr>
              ) : (
                todayRecords.map((record, index) => (
                  <tr key={record.attendance_id || index}>
                    <td>{record.roll_no}</td>
                    <td>{record.name}</td>
                    <td>{record.attendance_time}</td>
                    <td>{record.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}