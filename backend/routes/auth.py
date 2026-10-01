from flask import Blueprint, request, jsonify
from werkzeug.security import check_password_hash
from db import get_db_connection

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()

    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({
            "success": False,
            "message": "Username and password are required"
        }), 400

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT admin_id, username, password
            FROM admins
            WHERE username = %s
        """

        cursor.execute(query, (username,))
        admin = cursor.fetchone()

        cursor.close()
        connection.close()

        if admin is None:
            return jsonify({
                "success": False,
                "message": "Invalid username or password"
            }), 401

        if not check_password_hash(admin["password"], password):
            return jsonify({
                "success": False,
                "message": "Invalid username or password"
            }), 401

        return jsonify({
            "success": True,
            "message": "Login successful",
            "admin": {
                "admin_id": admin["admin_id"],
                "username": admin["username"]
            }
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": "Database error",
            "error": str(e)
        }), 500