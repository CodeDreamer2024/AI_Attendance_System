import os
import cv2

from flask import Blueprint, request, jsonify
from db import get_db_connection

face_bp = Blueprint("face", __name__)

BASE_DATASET_FOLDER = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "dataset"
)


@face_bp.route(
    "/api/students/<int:student_id>/faces",
    methods=["POST"],
)
@face_bp.route(
    "/api/students/<int:student_id>/upload-faces",
    methods=["POST"],
)
def upload_face_images(student_id):

    try:
        # -----------------------------------
        # 1. Check whether student exists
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
        # 2. Get uploaded images
        # -----------------------------------

        files = request.files.getlist("images")

        if not files:
            return jsonify({
                "success": False,
                "message": "No images uploaded"
            }), 400


        # -----------------------------------
        # 3. Check number of images
        # -----------------------------------

        if len(files) < 1:
            return jsonify({
                "success": False,
                "message": "Please upload at least 1 face image"
            }), 400

        if len(files) > 5:
            return jsonify({
                "success": False,
                "message": "You can upload a maximum of 5 face images"
            }), 400


        # -----------------------------------
        # 4. Create student's folder
        # -----------------------------------

        folder_name = student["image_folder"]

        student_folder = os.path.join(
            BASE_DATASET_FOLDER,
            str(folder_name)
        )

        os.makedirs(student_folder, exist_ok=True)


        # -----------------------------------
        # 5. Save images
        # -----------------------------------

        saved_images = []

        for index, file in enumerate(files, start=1):

            if file.filename == "":
                continue

            # Read file into memory
            file_bytes = file.read()

            # Convert to OpenCV image
            image_array = bytearray(file_bytes)

            image = cv2.imdecode(
                __import__("numpy").frombuffer(
                    image_array,
                    dtype=__import__("numpy").uint8
                ),
                cv2.IMREAD_COLOR
            )

            # Check whether it is a valid image
            if image is None:
                return jsonify({
                    "success": False,
                    "message": f"Invalid image: {file.filename}"
                }), 400


            # Save as JPG
            filename = f"face_{index:02d}.jpg"

            file_path = os.path.join(
                student_folder,
                filename
            )

            cv2.imwrite(file_path, image)

            saved_images.append(filename)


        # -----------------------------------
        # 6. Check successful uploads
        # -----------------------------------

        if len(saved_images) < 1:
            return jsonify({
                "success": False,
                "message": "At least 1 valid image is required"
            }), 400


        return jsonify({
            "success": True,
            "message": "Face images uploaded successfully",
            "student_id": student_id,
            "student_name": student["name"],
            "image_count": len(saved_images),
            "images": saved_images
        }), 201


    except Exception as e:

        return jsonify({
            "success": False,
            "message": "Failed to upload face images",
            "error": str(e)
        }), 500