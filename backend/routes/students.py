import os
import shutil

from flask import Blueprint, request, jsonify
from db import get_db_connection

students_bp = Blueprint("students", __name__)


# GET ALL STUDENTS
@students_bp.route("/api/students", methods=["GET"])
def get_students():
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                student_id,
                roll_no,
                name,
                department,
                semester,
                email,
                phone,
                image_folder,
                created_at
            FROM students
            ORDER BY student_id DESC
        """

        cursor.execute(query)
        students = cursor.fetchall()

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "students": students
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to fetch students",
            "error": str(e)
        }), 500


# GET ONE STUDENT
@students_bp.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id):
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                student_id,
                roll_no,
                name,
                department,
                semester,
                email,
                phone,
                image_folder,
                created_at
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

        return jsonify({
            "success": True,
            "student": student
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to fetch student",
            "error": str(e)
        }), 500


# REGISTER STUDENT
@students_bp.route("/api/students", methods=["POST"])
def add_student():
    try:
        data = request.get_json()

        roll_no = data.get("roll_no")
        name = data.get("name")
        department = data.get("department")
        semester = data.get("semester")
        email = data.get("email")
        phone = data.get("phone")

        if not roll_no or not name:
            return jsonify({
                "success": False,
                "message": "Roll number and name are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO students
            (roll_no, name, department, semester, email, phone, image_folder)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        image_folder = roll_no

        cursor.execute(query, (
            roll_no,
            name,
            department,
            semester,
            email,
            phone,
            image_folder
        ))

        connection.commit()

        student_id = cursor.lastrowid

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Student registered successfully",
            "student_id": student_id
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to register student",
            "error": str(e)
        }), 500


# UPDATE STUDENT
@students_bp.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    try:
        data = request.get_json()

        roll_no = data.get("roll_no")
        name = data.get("name")
        department = data.get("department")
        semester = data.get("semester")
        email = data.get("email")
        phone = data.get("phone")

        if not roll_no or not name:
            return jsonify({
                "success": False,
                "message": "Roll number and name are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            UPDATE students
            SET
                roll_no = %s,
                name = %s,
                department = %s,
                semester = %s,
                email = %s,
                phone = %s
            WHERE student_id = %s
        """

        cursor.execute(query, (
            roll_no,
            name,
            department,
            semester,
            email,
            phone,
            student_id
        ))

        connection.commit()

        if cursor.rowcount == 0:
            cursor.close()
            connection.close()

            return jsonify({
                "success": False,
                "message": "Student not found"
            }), 404

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Student updated successfully"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to update student",
            "error": str(e)
        }), 500


# DELETE STUDENT
@students_bp.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT image_folder FROM students WHERE student_id = %s",
            (student_id,)
        )
        student = cursor.fetchone()

        query = """
            DELETE FROM students
            WHERE student_id = %s
        """

        cursor.execute(query, (student_id,))
        connection.commit()

        if cursor.rowcount == 0:
            cursor.close()
            connection.close()

            return jsonify({
                "success": False,
                "message": "Student not found"
            }), 404

        cursor.close()
        connection.close()

        if student and student["image_folder"]:
            base_dataset = os.path.join(
                os.path.dirname(os.path.dirname(__file__)),
                "dataset"
            )
            student_folder = os.path.join(
                base_dataset,
                str(student["image_folder"])
            )
            if os.path.isdir(student_folder):
                shutil.rmtree(student_folder)

        base_encodings = os.path.join(
            os.path.dirname(os.path.dirname(__file__)),
            "encodings"
        )
        encoding_file = os.path.join(
            base_encodings,
            f"{student_id}.pkl"
        )
        if os.path.isfile(encoding_file):
            os.remove(encoding_file)

        return jsonify({
            "success": True,
            "message": "Student deleted successfully"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to delete student",
            "error": str(e)
        }), 500