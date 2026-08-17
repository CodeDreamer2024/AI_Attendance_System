from flask import Flask
from db import get_db_connection

app = Flask(__name__)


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