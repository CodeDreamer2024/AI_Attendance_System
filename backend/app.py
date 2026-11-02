from flask import Flask
from db import get_db_connection
from routes.auth import auth_bp
from routes.students import students_bp
from routes.attendance import attendance_bp
from routes.face import face_bp
from routes.encoding import encoding_bp
from routes.recognition import recognition_bp

app = Flask(__name__)

app.register_blueprint(auth_bp)
app.register_blueprint(students_bp)
app.register_blueprint(attendance_bp)
app.register_blueprint(face_bp)
app.register_blueprint(encoding_bp)
app.register_blueprint(recognition_bp)

@app.route("/")
def home():
    return "AI Attendance Backend is running!"


@app.route("/db-test")
def db_test():
    try:
        connection = get_db_connection()

        if connection.is_connected():
            connection.close()
            return "Database connection successful!"

        return "Database connection failed."

    except Exception as e:
        return f"Database connection error: {str(e)}"


if __name__ == "__main__":
    app.run(debug=True)