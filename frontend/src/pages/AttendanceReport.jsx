import { useEffect, useState } from "react";
import { getAttendance, getAttendanceByDate } from "../api.js";

export default function AttendanceReport() {
  const [records, setRecords] = useState([]);
  const [date, setDate] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async (d) => {
    try {
      setLoading(true);

      const res = d
        ? await getAttendanceByDate(d)
        : await getAttendance();

      setRecords(res.data.attendance || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(date);
  }, [date]);

  const filtered = records.filter((r) =>
    `${r.roll_no || ""} ${r.name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const exportCSV = () => {
    const header = [
      "Roll No",
      "Name",
      "Department",
      "Semester",
      "Date",
      "Time",
      "Status",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filtered.map((r) => [
      r.roll_no,
      r.name,
      r.department,
      r.semester,
      String(r.attendance_date || "").slice(0, 10),
      r.attendance_time,
      r.status,
    ]);

    const csv = [
      header,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = `attendance_${date || "all"}.csv`;

    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1>Attendance Report</h1>

      {error && (
        <p className="msg error">{error}</p>
      )}

      <div className="filters">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <input
          placeholder="Search roll no or name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          type="button"
          className="btn secondary"
          onClick={() => {
            setDate("");
            setSearch("");
          }}
        >
          Reset
        </button>

        <button
          type="button"
          className="btn"
          onClick={exportCSV}
          disabled={!filtered.length}
        >
          Export CSV
        </button>
      </div>

      <div className="card">
        {loading ? (
          <p className="muted">Loading attendance records...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Sem</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r, index) => (
                    <tr key={r.attendance_id || index}>
                      <td>{r.roll_no}</td>
                      <td>{r.name}</td>
                      <td>{r.department}</td>
                      <td>{r.semester}</td>
                      <td>
                        {String(r.attendance_date || "").slice(0, 10)}
                      </td>
                      <td>{r.attendance_time}</td>
                      <td>{r.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}