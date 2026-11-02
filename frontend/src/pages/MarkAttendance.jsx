import { useState } from "react";
import FaceCapture from "../components/FaceCapture.jsx";
import { recognizeFace, markAttendance } from "../api.js";

export default function MarkAttendance() {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleCapture = async (blob) => {
    if (!blob) {
      setResult({
        type: "error",
        text: "No image captured. Please try again.",
      });
      return;
    }

    if (busy) return;

    setBusy(true);
    setResult(null);

    try {
      const rec = await recognizeFace(blob);

      if (!rec.data.recognized) {
        setResult({
          type: "error",
          text: "Face not recognized. Please try again.",
        });
        return;
      }

      const { student_id, name, roll_no } = rec.data;

      if (!student_id) {
        setResult({
          type: "error",
          text: "Student information was not returned by the server.",
        });
        return;
      }

      try {
        await markAttendance(student_id);

        setResult({
          type: "success",
          text: `Attendance marked for ${name} (${roll_no}).`,
        });
      } catch (err) {
        const message =
          err.response?.data?.message ||
          "Failed to mark attendance.";

        setResult({
          type: /already/i.test(message) ? "warn" : "error",
          text: `${name || "Student"} (${roll_no || "N/A"}): ${message}`,
        });
      }
    } catch (err) {
      setResult({
        type: "error",
        text:
          err.response?.data?.message ||
          "Face recognition failed. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1>Mark Attendance</h1>

      <div className="card">
        <p>
          Look at the camera. Only one face should be visible.
          Click Capture to mark your attendance.
        </p>

        <FaceCapture
          onCapture={handleCapture}
          buttonText={busy ? "Processing..." : "Capture & Mark"}
        />

        {busy && (
          <p className="muted">
            Recognizing face and processing attendance...
          </p>
        )}

        {result && (
          <div className={`result ${result.type}`}>
            {result.text}
          </div>
        )}
      </div>
    </div>
  );
}