import { useEffect, useState } from "react";
import FaceCapture from "../components/FaceCapture.jsx";
import {
  addStudent,
  deleteStudent,
  uploadFaceImages,
  generateEncoding,
} from "../api.js";

const empty = {
  roll_no: "",
  name: "",
  department: "",
  semester: "",
  phone: "",
  email: "",
};

const MIN_PHOTOS = 1;
const MAX_PHOTOS = 5;

export default function RegisterStudent() {
  const [form, setForm] = useState(empty);
  const [photos, setPhotos] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addPhoto = (blob) => {
    if (!blob) return;

    setPhotos((current) => {
      if (current.length >= MAX_PHOTOS) {
        setMsg({
          type: "error",
          text: `A maximum of ${MAX_PHOTOS} face photos are allowed.`,
        });
        return current;
      }

      setMsg({ type: "", text: "" });
      return [...current, blob];
    });
  };

  const addFiles = (e) => {
    const files = Array.from(e.target.files || []);
    setPhotos((current) => {
      const remainingSlots = MAX_PHOTOS - current.length;

      if (files.length > remainingSlots) {
        setMsg({
          type: "error",
          text: `You can add only ${MAX_PHOTOS} face photos.`,
        });
      } else {
        setMsg({ type: "", text: "" });
      }

      return [...current, ...files.slice(0, Math.max(0, remainingSlots))];
    });
    e.target.value = "";
  };

  useEffect(() => {
    const urls = photos.map((photo) =>
      URL.createObjectURL(photo)
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photos]);

  const submit = async (e) => {
    e.preventDefault();

    if (
      !form.roll_no.trim() ||
      !form.name.trim() ||
      !form.department.trim() ||
      !form.semester.trim()
    ) {
      setMsg({
        type: "error",
        text: "Roll no, name, department and semester are required.",
      });
      return;
    }

    if (
      form.email &&
      !/^\S+@\S+\.\S+$/.test(form.email)
    ) {
      setMsg({
        type: "error",
        text: "Enter a valid email address.",
      });
      return;
    }

    if (photos.length < MIN_PHOTOS) {
      setMsg({
        type: "error",
        text: `Please add at least ${MIN_PHOTOS} face photos.`,
      });
      return;
    }

    setLoading(true);
    setMsg({ type: "", text: "" });
    let registeredId = null;

    try {
      const studentData = {
        ...form,
        roll_no: form.roll_no.trim(),
        name: form.name.trim(),
        department: form.department.trim(),
        semester: form.semester.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      };

      const res = await addStudent(studentData);
      const id = res.data.student_id;
      registeredId = id;

      if (!id) {
        throw new Error("Student ID was not returned by the server.");
      }

      const files = photos.map((photo, index) =>
        photo instanceof File
          ? photo
          : new File(
              [photo],
              `face_${index + 1}.jpg`,
              { type: photo.type || "image/jpeg" }
            )
      );

      await uploadFaceImages(id, files);
      await generateEncoding(id);

      setMsg({
        type: "success",
        text: "Student registered and face encoding generated.",
      });

      setForm(empty);
      setPhotos([]);
    } catch (err) {
      if (registeredId) {
        await deleteStudent(registeredId).catch(() => {});
      }

      setMsg({
        type: "error",
        text:
          err.response?.data?.message ||
          err.message ||
          "Registration failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Register Student</h1>

      {msg.text && (
        <div
          className={`notice ${msg.type}`}
          role={msg.type === "error" ? "alert" : "status"}
        >
          <span>{msg.text}</span>
          <button
            type="button"
            className="notice-close"
            onClick={() => setMsg({ type: "", text: "" })}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <div className="two-col">
        <form className="card" onSubmit={submit}>
          <h3>Student Details</h3>

          {[
            ["roll_no", "Roll No"],
            ["name", "Full Name"],
            ["department", "Department"],
            ["semester", "Semester"],
            ["phone", "Phone"],
            ["email", "Email"],
          ].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={key}>{label}</label>

              <input
                id={key}
                name={key}
                type={key === "email" ? "email" : key === "phone" ? "tel" : "text"}
                value={form[key]}
                onChange={change}
                required={
                  ["roll_no", "name", "department", "semester"].includes(key)
                }
              />
            </div>
          ))}

          <button
            type="submit"
            className="btn"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register Student"}
          </button>
        </form>

        <div className="card">
          <h3>Face Images ({photos.length} added)</h3>

          <FaceCapture
            onCapture={addPhoto}
            buttonText="Capture Photo"
          />

          <label>Or upload from computer</label>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={addFiles}
          />

          <div className="thumbs">
            {previewUrls.map((url, index) => (
              <div className="thumb" key={url}>
                <img
                  src={url}
                  alt={`Face ${index + 1}`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setPhotos((p) =>
                      p.filter((_, i) => i !== index)
                    )
                  }
                  aria-label="Remove photo"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {photos.length > 0 && (
            <button
              type="button"
              className="btn secondary"
              onClick={() => setPhotos([])}
            >
              Clear Photos
            </button>
          )}

          <p className="muted">
            Add 1 to 5 face photos for registration.
          </p>
        </div>
      </div>
    </div>
  );
}