// Demo-data mode: pretends to be the Flask backend so the frontend works on its own.
// Turn on/off with VITE_USE_MOCK in .env.development
import { AxiosError } from "axios";
import { localDate } from "../utils.js";

const names = [
  ["25MCAA08", "Ankita Kumari"], ["25MCAA40", "Sanyukta Bhattacharya"], ["25MCAA12", "Rahul Sharma"],
  ["25MCAA21", "Priya Nair"], ["25MCAA33", "Arjun Reddy"], ["25MCAA05", "Meera Iyer"],
  ["25MCAA17", "Karthik Subramanian"], ["25MCAA26", "Fatima Sheikh"], ["25MCAA29", "Vikram Singh"],
  ["25MCAA37", "Ananya Das"], ["25MCAA14", "Rohan Gupta"], ["25MCAA42", "Divya Menon"],
];

let students = names.map(([roll_no, name], i) => ({
  student_id: i + 1, roll_no, name, department: "MCA", semester: "3",
  phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`,
  email: `${name.split(" ")[0].toLowerCase()}@example.com`,
}));

// tiny seeded random so the demo data is the same on every reload
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const time = () => {
  const m = Math.floor(rnd() * 25), s = Math.floor(rnd() * 60);
  return `09:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

let attendance = [];
let nextAttId = 1;
const addAtt = (student, date, t = time()) => {
  attendance.push({
    attendance_id: nextAttId++, student_id: student.student_id, roll_no: student.roll_no,
    name: student.name, department: student.department, semester: student.semester,
    attendance_date: date, attendance_time: t, status: "Present",
  });
};

for (let back = 13; back >= 1; back--) {
  const d = new Date(); d.setDate(d.getDate() - back);
  if (d.getDay() === 0) continue; // no classes on Sunday
  students.forEach((s) => { if (rnd() < 0.82) addAtt(s, localDate(d)); });
}
students.slice(0, 5).forEach((s) => addAtt(s, localDate()));

const ok = (data, status = 200) => ({ status, data });
const fail = (status, message) => ({ status, data: { success: false, message } });
let recognizeCalls = 0;

function route(method, path, body) {
  let m;
  if (method === "post" && path === "/login") {
    return body?.username === "admin" && body?.password === "admin123"
      ? ok({ success: true, message: "Login successful" })
      : fail(401, "Invalid username or password");
  }
  if (path === "/students" && method === "get") return ok({ success: true, students });
  if (path === "/students" && method === "post") {
    if (students.some((s) => s.roll_no === body.roll_no)) return fail(409, "A student with this roll number already exists");
    const s = { ...body, student_id: Math.max(0, ...students.map((x) => x.student_id)) + 1 };
    students = [...students, s];
    return ok({ success: true, student_id: s.student_id }, 201);
  }
  if ((m = path.match(/^\/students\/(\d+)$/))) {
    const id = Number(m[1]);
    if (method === "put") { students = students.map((s) => (s.student_id === id ? { ...s, ...body } : s)); return ok({ success: true }); }
    if (method === "delete") {
      students = students.filter((s) => s.student_id !== id);
      attendance = attendance.filter((a) => a.student_id !== id);
      return ok({ success: true });
    }
  }
  if (path.match(/^\/students\/\d+\/(?:faces|upload-faces)$/)) return ok({ success: true, images_saved: 5 }, 201);
  if (path.match(/^\/students\/\d+\/generate-encoding$/)) return ok({ success: true, message: "Face encoding generated successfully" }, 201);

  if (path === "/recognize-face" && method === "post") {
    recognizeCalls++;
    if (recognizeCalls % 4 === 0) return ok({ success: true, recognized: false, message: "Face not recognized" });
    const today = localDate();
    const done = new Set(attendance.filter((a) => a.attendance_date === today).map((a) => a.student_id));
    const pick = students.find((s) => !done.has(s.student_id)) || students[0];
    return ok({ success: true, recognized: true, student_id: pick.student_id, name: pick.name, roll_no: pick.roll_no, distance: 0.38 });
  }

  const sorted = (rows) => [...rows].sort((a, b) =>
    (b.attendance_date + b.attendance_time).localeCompare(a.attendance_date + a.attendance_time));
  if (path === "/attendance" && method === "get") return ok({ success: true, attendance: sorted(attendance) });
  if (path === "/attendance" && method === "post") {
    const today = localDate();
    if (attendance.some((a) => a.student_id === body.student_id && a.attendance_date === today))
      return fail(409, "Attendance already marked for today");
    const s = students.find((x) => x.student_id === body.student_id);
    if (!s) return fail(404, "Student not found");
    const now = new Date();
    addAtt(s, today, now.toTimeString().slice(0, 8));
    return ok({ success: true, message: "Attendance marked successfully" }, 201);
  }
  if ((m = path.match(/^\/attendance\/date\/(.+)$/)))
    return ok({ success: true, date: m[1], attendance: sorted(attendance).filter((a) => a.attendance_date === m[1]) });
  if ((m = path.match(/^\/attendance\/student\/(\d+)$/)))
    return ok({ success: true, student_id: Number(m[1]),
      attendance: sorted(attendance).filter((a) => a.student_id === Number(m[1])) });

  return fail(404, "Not found");
}

export default function mockAdapter(config) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let body = config.data;
      if (typeof body === "string") { try { body = JSON.parse(body); } catch { /* ignore */ } }
      const path = (config.url || "").replace(/^\/api/, "").split("?")[0];
      const out = route((config.method || "get").toLowerCase(), path, body);
      const response = { data: out.data, status: out.status, statusText: String(out.status), headers: {}, config, request: {} };
      if (out.status < 300) resolve(response);
      else reject(new AxiosError(out.data.message, "ERR_BAD_REQUEST", config, null, response));
    }, 300);
  });
}