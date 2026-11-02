import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getStudentAttendance } from "../api.js";

export default function StudentHistory() {
  const { id } = useParams();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await getStudentAttendance(id);

        setRecords(
          Array.isArray(res.data)
            ? res.data
            : res.data.attendance || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load student attendance history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [id]);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Student Attendance History</h1>
          <p className="muted">View individual student attendance records.</p>
        </div>

        <Link to="/students" className="btn secondary">
          Back to Students
        </Link>
      </div>

      <div className="card">
        <h3>Attendance Records</h3>

        {loading && <p className="muted">Loading records...</p>}

        {error && <p className="msg error">{error}</p>}

        {!loading && !error && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {records.length > 0 ? (
                  records.map((record, index) => (
                    <tr key={record.id || index}>
                      <td>{record.date || "-"}</td>
                      <td>{record.time || record.marked_at || "-"}</td>
                      <td>
                        <span className="badge success">
                          {record.status || "Present"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="empty">
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}