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
  const [attempt, setAttempt] = useState(0);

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
  }, [attempt]);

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

  if (error) {
    return (
      <div>
        <p className="msg error">{error}</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setError("");
            setLoading(true);
            setAttempt((value) => value + 1);
          }}
        >
          Retry Camera
        </button>
      </div>
    );
  }

  return (
    <div className="camera">
      <div className="cam-frame">
        {loading && (
          <div className="cam-loading">Starting camera...</div>
        )}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={(event) => {
            event.currentTarget.play().catch(() => {});
          }}
        />
        <span className="corner tl" />
        <span className="corner tr" />
        <span className="corner bl" />
        <span className="corner br" />
      </div>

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