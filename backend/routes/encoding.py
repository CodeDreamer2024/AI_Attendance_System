import os
import pickle
import face_recognition
import shutil

from flask import Blueprint, jsonify
from db import get_db_connection

encoding_bp = Blueprint("encoding", __name__)

BASE_DATASET_FOLDER = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "dataset"
)

BASE_ENCODING_FOLDER = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "encodings"
)


def remove_student_registration(student_id, image_folder):
    student_folder = os.path.join(
        BASE_DATASET_FOLDER,
        str(image_folder)
    )
    if os.path.isdir(student_folder):
        shutil.rmtree(student_folder)

    encoding_file = os.path.join(
        BASE_ENCODING_FOLDER,
        f"{student_id}.pkl"
    )
    if os.path.isfile(encoding_file):
        os.remove(encoding_file)

    connection = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute(
            "DELETE FROM students WHERE student_id = %s",
            (student_id,)
        )
        connection.commit()
        cursor.close()
    finally:
        if connection is not None:
            connection.close()


@encoding_bp.route(
    "/api/students/<int:student_id>/generate-encoding",
    methods=["POST"]
)
def generate_encoding(student_id):

    try:
        # -----------------------------------
        # 1. Get student information
        # -----------------------------------

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                student_id,
                roll_no,
                name,
                image_folder
            FROM students
            WHERE student_id = %s
        """

        cursor.execute(query, (student_id,))
        student = cursor.fetchone()

        cursor.close()
        connection.close()

        if student is None:
            return jsonify({
                "success": False,
                "message": "Student not found"
            }), 404


        # -----------------------------------
        # 2. Find student's image folder
        # -----------------------------------

        student_folder = os.path.join(
            BASE_DATASET_FOLDER,
            str(student["image_folder"])
        )

        if not os.path.exists(student_folder):
            return jsonify({
                "success": False,
                "message": "Student face images not found"
            }), 404


        # -----------------------------------
        # 3. Get image files
        # -----------------------------------

        image_files = [
            file for file in os.listdir(student_folder)
            if file.lower().endswith(
                (".jpg", ".jpeg", ".png")
            )
        ]

        if not image_files:
            return jsonify({
                "success": False,
                "message": "No face images found"
            }), 404


        # -----------------------------------
        # 4. Generate encodings
        # -----------------------------------

        encodings = []

        for image_file in image_files:

            image_path = os.path.join(
                student_folder,
                image_file
            )

            image = face_recognition.load_image_file(
                image_path
            )

            face_locations = face_recognition.face_locations(
                image
            )

            if len(face_locations) != 1:
                continue

            face_encoding = face_recognition.face_encodings(
                image,
                face_locations
            )[0]

            encodings.append(face_encoding)


        # -----------------------------------
        # 5. Check generated encodings
        # -----------------------------------

        if not encodings:
            remove_student_registration(
                student["student_id"],
                student["image_folder"]
            )
            return jsonify({
                "success": False,
                "message": "No valid face found in the uploaded images"
            }), 400


        # -----------------------------------
        # 6. Create encoding folder
        # -----------------------------------

        os.makedirs(
            BASE_ENCODING_FOLDER,
            exist_ok=True
        )


        # -----------------------------------
        # 7. Save encodings
        # -----------------------------------

        encoding_file = os.path.join(
            BASE_ENCODING_FOLDER,
            f"{student['student_id']}.pkl"
        )

        encoding_data = {
            "student_id": student["student_id"],
            "roll_no": student["roll_no"],
            "name": student["name"],
            "encodings": encodings
        }

        with open(encoding_file, "wb") as file:
            pickle.dump(
                encoding_data,
                file
            )


        # -----------------------------------
        # 8. Return success
        # -----------------------------------

        return jsonify({
            "success": True,
            "message": "Face encoding generated successfully",
            "student_id": student["student_id"],
            "student_name": student["name"],
            "images_processed": len(image_files),
            "encodings_generated": len(encodings)
        }), 201


    except Exception as e:
        student = locals().get("student")
        if student:
            remove_student_registration(
                student["student_id"],
                student["image_folder"]
            )

        return jsonify({
            "success": False,
            "message": "Failed to generate face encoding",
            "error": str(e)
        }), 500