from flask import Blueprint, request, jsonify
from db import get_db_connection

attendance_bp = Blueprint("attendance", __name__)


# GET ALL ATTENDANCE
@attendance_bp.route("/api/attendance", methods=["GET"])
def get_attendance():
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                a.attendance_id,
                a.student_id,
                s.roll_no,
                s.name,
                s.department,
                s.semester,
                a.attendance_date,
                a.attendance_time,
                a.status
            FROM attendance a
            JOIN students s
                ON a.student_id = s.student_id
            ORDER BY a.attendance_date DESC,
                     a.attendance_time DESC
        """

        cursor.execute(query)
        records = cursor.fetchall()

        for record in records:
            if record["attendance_time"] is not None:
                record["attendance_time"] = str(record["attendance_time"])

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "attendance": records
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to fetch attendance",
            "error": str(e)
        }), 500


# GET ATTENDANCE BY DATE
@attendance_bp.route("/api/attendance/date/<date>", methods=["GET"])
def get_attendance_by_date(date):
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                a.attendance_id,
                a.student_id,
                s.roll_no,
                s.name,
                s.department,
                s.semester,
                a.attendance_date,
                a.attendance_time,
                a.status
            FROM attendance a
            JOIN students s
                ON a.student_id = s.student_id
            WHERE a.attendance_date = %s
            ORDER BY a.attendance_time ASC
        """

        cursor.execute(query, (date,))
        records = cursor.fetchall()

        for record in records:
            if record["attendance_time"] is not None:
                record["attendance_time"] = str(record["attendance_time"])

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "date": date,
            "attendance": records
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to fetch attendance for date",
            "error": str(e)
        }), 500


# GET ATTENDANCE FOR ONE STUDENT
@attendance_bp.route(
    "/api/attendance/student/<int:student_id>",
    methods=["GET"]
)
def get_student_attendance(student_id):
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                a.attendance_id,
                a.attendance_date,
                a.attendance_time,
                a.status
            FROM attendance a
            WHERE a.student_id = %s
            ORDER BY a.attendance_date DESC,
                     a.attendance_time DESC
        """

        cursor.execute(query, (student_id,))
        records = cursor.fetchall()

        for record in records:
            if record["attendance_time"] is not None:
                record["attendance_time"] = str(record["attendance_time"])

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "student_id": student_id,
            "attendance": records
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to fetch student attendance",
            "error": str(e)
        }), 500


# MARK ATTENDANCE
@attendance_bp.route("/api/attendance", methods=["POST"])
def mark_attendance():
    try:
        data = request.get_json()

        student_id = data.get("student_id")
        status = data.get("status", "Present")

        if not student_id:
            return jsonify({
                "success": False,
                "message": "Student ID is required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Check whether attendance is already marked today
        check_query = """
            SELECT attendance_id
            FROM attendance
            WHERE student_id = %s
              AND attendance_date = CURDATE()
        """

        cursor.execute(check_query, (student_id,))
        existing_record = cursor.fetchone()

        if existing_record:
            cursor.close()
            connection.close()

            return jsonify({
                "success": False,
                "message": "Attendance already marked for today"
            }), 409

        insert_query = """
            INSERT INTO attendance
            (
                student_id,
                attendance_date,
                attendance_time,
                status
            )
            VALUES
            (
                %s,
                CURDATE(),
                CURTIME(),
                %s
            )
        """

        cursor.execute(insert_query, (student_id, status))
        connection.commit()

        attendance_id = cursor.lastrowid

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "message": "Attendance marked successfully",
            "attendance_id": attendance_id
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Failed to mark attendance",
            "error": str(e)
        }), 500