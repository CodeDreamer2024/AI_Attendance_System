import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  Percent,
  Sparkles,
  Users,
} from "lucide-react";
import { getStudents, getAttendanceByDate } from "../api.js";
import { prettyDate } from "../util.js";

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
  const attendanceRate = totalStudents
    ? Math.round((present / totalStudents) * 100)
    : 0;
  const todayLabel = prettyDate(today());

  if (loading) {
    return (
      <div className="dashboard-page">
        <p className="muted">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome back! Here&apos;s what&apos;s happening today.
          </p>
        </div>
        <div className="dashboard-date">
          <CalendarDays aria-hidden="true" size={20} />
          <div>
            <span>TODAY</span>
            <strong>{todayLabel}</strong>
          </div>
        </div>
      </header>

      {error && <p className="msg error">{error}</p>}

      <section className="dashboard-hero">
        <div>
          <p>ATTEND AI SYSTEM</p>
          <h2>Smart Attendance Management</h2>
          <span>Manage students, track attendance and monitor daily activity from one place.</span>
        </div>
        <Sparkles aria-hidden="true" className="dashboard-hero-icon" />
      </section>

      <section className="dashboard-overview">
        <div className="dashboard-section-heading">
          <h2>Attendance Overview</h2>
          <p>Attendance statistics for {todayLabel}</p>
        </div>

        <div className="dashboard-stats">
          <article className="dashboard-stat">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon students"><Users size={19} /></span>
              <span className="dashboard-stat-label">TOTAL STUDENTS</span>
            </div>
            <strong>{totalStudents}</strong>
            <p>Registered students</p>
          </article>

          <article className="dashboard-stat">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon present"><CircleCheck size={19} /></span>
              <span className="dashboard-stat-label">PRESENT TODAY</span>
            </div>
            <strong>{present}</strong>
            <p>Students marked present</p>
          </article>

          <article className="dashboard-stat">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon unmarked"><CircleAlert size={19} /></span>
              <span className="dashboard-stat-label">NOT MARKED</span>
            </div>
            <strong>{absent}</strong>
            <p>Students without a present record</p>
          </article>

          <article className="dashboard-stat">
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-icon rate"><Percent size={19} /></span>
              <span className="dashboard-stat-label">ATTENDANCE RATE</span>
            </div>
            <strong>{attendanceRate}%</strong>
            <p>Attendance percentage</p>
          </article>
        </div>
      </section>

      <section className="dashboard-lower">
        <div className="card dashboard-actions">
          <h2>Quick Actions</h2>

          <Link to="/register">
            <span>Register Student</span>
            <ArrowRight size={17} />
          </Link>
          <Link to="/mark-attendance">
            <span>Mark Attendance</span>
            <ArrowRight size={17} />
          </Link>
          <Link to="/attendance">
            <span>View Reports</span>
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="card dashboard-attendance">
          <div className="dashboard-table-heading">
            <div>
              <h2>Today&apos;s Attendance</h2>
              <p>{todayRecords.length} students marked present</p>
            </div>
            <Link to="/attendance" aria-label="View all attendance">
              <ArrowRight size={18} />
            </Link>
          </div>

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
                      <td><span className="dashboard-present-badge">{record.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}