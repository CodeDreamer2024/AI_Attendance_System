
import os
import pickle
import numpy as np
import face_recognition

from flask import Blueprint, request, jsonify
from db import get_db_connection

recognition_bp = Blueprint("recognition", __name__)

BASE_ENCODING_FOLDER = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "encodings"
)

# Lower tolerance means stricter face matching.
FACE_MATCH_TOLERANCE = 0.50


@recognition_bp.route(
    "/api/recognize-face",
    methods=["POST"]
)
def recognize_face():

    try:
        # 1. Get the image sent by the frontend
        
        
        print("Content-Type:", request.content_type)
        print("Uploaded file fields:", list(request.files.keys()))
        print("Form fields:", list(request.form.keys()))

        if "image" not in request.files:
            return jsonify({
                "success": False,
                "message": "Please upload an image using the image field"
            }), 400

        image_file = request.files["image"]

        if not image_file.filename:
            return jsonify({
                "success": False,
                "message": "No image selected"
            }), 400

        # 2. Convert the uploaded image to RGB format
        image = face_recognition.load_image_file(image_file)

        # 3. Detect faces and generate their encodings
        face_locations = face_recognition.face_locations(image)

        if len(face_locations) == 0:
            return jsonify({
                "success": False,
                "recognized": False,
                "message": "No face detected"
            }), 400

        if len(face_locations) > 1:
            return jsonify({
                "success": False,
                "recognized": False,
                "message": "Please ensure only one face is visible"
            }), 400

        face_encodings = face_recognition.face_encodings(
            image,
            face_locations
        )

        if not face_encodings:
            return jsonify({
                "success": False,
                "recognized": False,
                "message": "Could not generate face encoding"
            }), 400

        unknown_encoding = face_encodings[0]

        # 4. Check whether saved student encodings exist
        if not os.path.isdir(BASE_ENCODING_FOLDER):
            return jsonify({
                "success": False,
                "message": "Encoding folder not found"
            }), 500

        known_encodings = []
        student_records = []

        for filename in os.listdir(BASE_ENCODING_FOLDER):

            if not filename.lower().endswith(".pkl"):
                continue

            encoding_path = os.path.join(
                BASE_ENCODING_FOLDER,
                filename
            )

            try:
                with open(encoding_path, "rb") as file:
                    data = pickle.load(file)

                saved_encodings = data.get("encodings", [])

                for encoding in saved_encodings:
                    known_encodings.append(
                        np.asarray(encoding)
                    )

                    student_records.append({
                        "student_id": data["student_id"]
                    })

            except (OSError, pickle.UnpicklingError, EOFError,
                    KeyError, TypeError, ValueError):
                # Skip invalid or incompatible encoding files
                continue

        if not known_encodings:
            return jsonify({
                "success": False,
                "message": "No valid student encodings found"
            }), 404

        # 5. Compare the live face with saved encodings
        distances = face_recognition.face_distance(
            known_encodings,
            unknown_encoding
        )

        best_index = int(np.argmin(distances))
        best_distance = float(distances[best_index])

        # 6. Decide whether the face matches
        if best_distance > FACE_MATCH_TOLERANCE:
            return jsonify({
                "success": True,
                "recognized": False,
                "message": "Face not recognized",
                "distance": round(best_distance, 4)
            }), 200

        matched_encoding = student_records[best_index]

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute(
                """
                SELECT student_id, roll_no, name
                FROM students
                WHERE student_id = %s
                """,
                (matched_encoding["student_id"],)
            )
            student = cursor.fetchone()
        finally:
            cursor.close()
            connection.close()

        if student is None:
            return jsonify({
                "success": True,
                "recognized": False,
                "message": "The recognized student is no longer registered"
            }), 200

        # 7. Return the recognized student's details
        return jsonify({
            "success": True,
            "recognized": True,
            "message": "Face recognized successfully",
            "student_id": student["student_id"],
            "roll_no": student["roll_no"],
            "name": student["name"],
            "distance": round(best_distance, 4)
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Face recognition failed",
            "error": str(e)
        }), 500
