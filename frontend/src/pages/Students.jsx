import { useEffect, useState } from "react";
import { getStudents, updateStudent, deleteStudent } from "../api.js";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const r = await getStudents();
      setStudents(r.data.students || []);
    } catch {
      setMsg({ type: "error", text: "Failed to load students." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = students.filter((s) =>
    `${s.roll_no} ${s.name} ${s.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;

    try {
      await deleteStudent(s.student_id);
      setMsg({ type: "success", text: "Student deleted successfully." });
      await load();
    } catch {
      setMsg({ type: "error", text: "Delete failed." });
    }
  };

  const save = async (e) => {
    e.preventDefault();

    if (!editing.roll_no?.trim() || !editing.name?.trim()) {
      setMsg({
        type: "error",
        text: "Roll number and name are required.",
      });
      return;
    }

    try {
      setSaving(true);
      await updateStudent(editing.student_id, editing);

      setMsg({ type: "success", text: "Student updated successfully." });
      setEditing(null);
      await load();
    } catch {
      setMsg({ type: "error", text: "Update failed." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1>Students</h1>

      {msg.text && (
        <p className={`msg ${msg.type}`}>{msg.text}</p>
      )}

      <input
        className="search"
        placeholder="Search by roll no, name or department"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="card">
        {loading ? (
          <p className="muted">Loading students...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Sem</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty">
                      No students found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((s) => (
                    <tr key={s.student_id}>
                      <td>{s.roll_no}</td>
                      <td>{s.name}</td>
                      <td>{s.department}</td>
                      <td>{s.semester}</td>
                      <td>{s.phone}</td>
                      <td>{s.email}</td>
                      <td>
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => setEditing({ ...s })}
                        >
                          Edit
                        </button>{" "}

                        <button
                          type="button"
                          className="btn small danger"
                          onClick={() => remove(s)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="modal">
          <form className="card" onSubmit={save}>
            <h3>Edit Student</h3>

            {["roll_no", "name", "department", "semester", "phone", "email"].map((k) => (
              <div key={k}>
                <label>{k.replace("_", " ")}</label>

                <input
                  value={editing[k] ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, [k]: e.target.value })
                  }
                  required={k === "roll_no" || k === "name"}
                />
              </div>
            ))}

            <button className="btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>{" "}

            <button
              type="button"
              className="btn secondary"
              onClick={() => setEditing(null)}
              disabled={saving}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </div>
  );
}