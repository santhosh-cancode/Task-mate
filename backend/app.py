
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
import re
from datetime import datetime, timedelta

from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash

from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Secure JWT configuration
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")

if not app.config["JWT_SECRET_KEY"]:
    raise RuntimeError(
        "JWT_SECRET_KEY is missing. Check your backend .env file."
    )

app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=7)

jwt = JWTManager(app)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

CORS(
    app,
    resources={
        r"/*": {
            "origins": cors_origins
        }
    }
)

DATABASE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "taskmate.db"
)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_due_date(value):
    if value is None or value == "":
        return None, True
    if not isinstance(value, str):
        return None, False
    try:
        datetime.strptime(value, "%Y-%m-%d")
        return value, True
    except ValueError:
        return None, False


# DATABASE CONNECTION
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# DATABASE INITIALIZATION
def init_db():
    with get_db() as conn:

        conn.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                priority TEXT DEFAULT 'Medium',
                completed INTEGER DEFAULT 0,
                due_date TEXT
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        columns = [
            row["name"]
            for row in conn.execute(
                "PRAGMA table_info(tasks)"
            ).fetchall()
        ]

        if "due_date" not in columns:
            conn.execute(
                "ALTER TABLE tasks ADD COLUMN due_date TEXT"
            )

        if "user_id" not in columns:
            conn.execute(
                "ALTER TABLE tasks ADD COLUMN user_id INTEGER"
            )


init_db()


# HOME
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "TaskMate API is running"
    })


# REGISTER
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "")
    email = data.get("email", "")
    password = data.get("password", "")

    if not all(
        isinstance(value, str)
        for value in [name, email, password]
    ):
        return jsonify({"error": "Invalid input"}), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or not email or not password:
        return jsonify({
            "error": "All fields are required"
        }), 400

    if not EMAIL_REGEX.match(email):
        return jsonify({
            "error": "Enter a valid email address"
        }), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must be at least 8 characters"
        }), 400

    hashed_password = generate_password_hash(password)

    try:
        with get_db() as conn:

            cursor = conn.execute("""
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
            """, (name, email, hashed_password))

            user_id = cursor.lastrowid

            # Assign old unowned tasks to the first account
            conn.execute("""
                UPDATE tasks
                SET user_id = ?
                WHERE user_id IS NULL
            """, (user_id,))

        return jsonify({
            "message": "Registration successful"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "error": "Email already registered"
        }), 409


# LOGIN
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({"error": "Invalid input"}), 400

    email = email.strip().lower()

    if not email or not password:
        return jsonify({
            "error": "Email and password are required"
        }), 400

    with get_db() as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,)
        ).fetchone()

    if not user or not check_password_hash(
        user["password"], password
    ):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    access_token = create_access_token(
        identity=str(user["id"])
    )

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }), 200


# GET USER TASKS
@app.route("/tasks", methods=["GET"])
@jwt_required()
def get_tasks():
    user_id = int(get_jwt_identity())

    with get_db() as conn:
        tasks = conn.execute("""
            SELECT * FROM tasks
            WHERE user_id = ?
            ORDER BY id DESC
        """, (user_id,)).fetchall()

    return jsonify([dict(task) for task in tasks])


# ADD TASK
@app.route("/tasks", methods=["POST"])
@jwt_required()
def add_task():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    name = data.get("name", "")
    priority = data.get("priority", "Medium")

    if not isinstance(name, str) or not name.strip():
        return jsonify({
            "error": "Task name required"
        }), 400

    if priority not in ["High", "Medium", "Low"]:
        return jsonify({
            "error": "Invalid priority"
        }), 400

    due_date, is_valid_date = validate_due_date(data.get("due_date"))
    if not is_valid_date:
        return jsonify({
            "error": "Due date must be in YYYY-MM-DD format"
        }), 400

    with get_db() as conn:
        cursor = conn.execute("""
            INSERT INTO tasks (name, priority, due_date, user_id)
            VALUES (?, ?, ?, ?)
        """, (
            name.strip(),
            priority,
            due_date,
            user_id
        ))

    return jsonify({
        "message": "Task added",
        "id": cursor.lastrowid
    }), 201


# UPDATE TASK
@app.route("/tasks/<int:task_id>", methods=["PUT"])
@jwt_required()
def update_task(task_id):
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    with get_db() as conn:
        existing = conn.execute("""
            SELECT * FROM tasks
            WHERE id = ? AND user_id = ?
        """, (task_id, user_id)).fetchone()

        if existing is None:
            return jsonify({
                "error": "Task not found"
            }), 404

        name = data.get("name", existing["name"])
        priority = data.get("priority", existing["priority"])
        due_date = data.get("due_date", existing["due_date"])

        if "completed" in data:
            completed = data["completed"]
        elif "status" in data:
            status = data["status"]
            completed = (
                1 if status in [
                    "Completed", "completed", 1, True
                ] else 0
            )
        else:
            completed = existing["completed"]

        if not isinstance(name, str) or not name.strip():
            return jsonify({
                "error": "Task name required"
            }), 400

        if priority not in ["High", "Medium", "Low"]:
            return jsonify({
                "error": "Invalid priority"
            }), 400

        due_date, is_valid_date = validate_due_date(
            data.get("due_date", existing["due_date"])
        )
        if not is_valid_date:
            return jsonify({
                "error": "Due date must be in YYYY-MM-DD format"
            }), 400

        conn.execute("""
            UPDATE tasks
            SET name = ?, priority = ?, due_date = ?, completed = ?
            WHERE id = ? AND user_id = ?
        """, (
            name.strip(),
            priority,
            due_date,
            int(bool(completed)),
            task_id,
            user_id
        ))

    return jsonify({
        "message": "Task updated"
    })


# DELETE TASK
@app.route("/tasks/<int:task_id>", methods=["DELETE"])
@jwt_required()
def delete_task(task_id):
    user_id = int(get_jwt_identity())

    with get_db() as conn:
        cursor = conn.execute("""
            DELETE FROM tasks
            WHERE id = ? AND user_id = ?
        """, (task_id, user_id))

        if cursor.rowcount == 0:
            return jsonify({
                "error": "Task not found"
            }), 404

    return jsonify({
        "message": "Task deleted"
    })


if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    app.run(debug=debug_mode, port=5000)
