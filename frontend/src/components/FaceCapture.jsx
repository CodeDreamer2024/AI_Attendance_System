import { useEffect, useRef, useState } from "react";

export default function FaceCapture({
  onCapture,
  buttonText = "Capture"
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    let active = true;

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera is not supported by this browser.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user"
          },
          audio: false
        });

        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        if (active) {
          setError(
            err.name === "NotAllowedError"
              ? "Please allow camera permission to continue."
              : "Webcam is not available. Please check your camera."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    startCamera();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || capturing) {
      return;
    }

    setCapturing(true);

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Unable to capture image.");
      setCapturing(false);
      return;
    }

    context.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          onCapture(blob);
        } else {
          setError("Failed to capture image. Please try again.");
        }

        setCapturing(false);
      },
      "image/jpeg",
      0.92
    );
  };

  if (loading) {
    return <p className="muted">Starting camera...</p>;
  }

  if (error) {
    return <p className="msg error">{error}</p>;
  }

  return (
    <div className="camera">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
      />

      <button
        type="button"
        className="btn"
        onClick={capture}
        disabled={capturing}
      >
        {capturing ? "Capturing..." : buttonText}
      </button>
    </div>
  );
}