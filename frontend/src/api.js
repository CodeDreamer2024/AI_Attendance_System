import axios from "axios";

// Central API configuration
const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
});

// ---------------- AUTH ----------------

export const loginAdmin = (username, password) =>
  api.post("/login", { username, password });

// ---------------- STUDENTS ----------------

export const getStudents = () =>
  api.get("/students");

export const addStudent = (data) =>
  api.post("/students", data);

export const updateStudent = (id, data) =>
  api.put(`/students/${id}`, data);

export const deleteStudent = (id) =>
  api.delete(`/students/${id}`);

// ---------------- FACE IMAGES ----------------

export const uploadFaceImages = (id, files) => {
  const form = new FormData();

  files.forEach((file) => {
    form.append("images", file);
  });

  return api.post(`/students/${id}/upload-faces`, form);
};

// ---------------- FACE ENCODING ----------------

export const generateEncoding = (id) =>
  api.post(`/students/${id}/generate-encoding`);

// ---------------- FACE RECOGNITION ----------------

export const recognizeFace = (imageBlob) => {
  const form = new FormData();

  form.append("image", imageBlob, "capture.jpg");

  return api.post("/recognize-face", form);
};

// ---------------- ATTENDANCE ----------------

export const markAttendance = (student_id) =>
  api.post("/attendance", { student_id });

export const getAttendance = () =>
  api.get("/attendance");

export const getAttendanceByDate = (date) =>
  api.get(`/attendance/date/${date}`);

export const getStudentAttendance = (id) =>
  api.get(`/attendance/student/${id}`);

export default api;
