from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# -------------------------------
# MySQL Connection
# -------------------------------
conn = mysql.connector.connect(
    host="localhost",
    user="root",
    password="NewPassword123",   # Change if your MySQL password is different
    database="recovery"
)

cursor = conn.cursor()

# -------------------------------
# Save Recovery Analysis
# -------------------------------
@app.route("/estimate", methods=["POST"])
def estimate():
    try:
        data = request.json

        city = data.get("city")
        disaster_type = data.get("disaster_type")
        workers = data.get("workers")
        total_time = data.get("total_time")

        # Insert into recovery_requests table
        sql = """
        INSERT INTO recovery_requests
        (user_id, city, disaster_type, workers, total_time)
        VALUES (%s, %s, %s, %s, %s)
        """

        cursor.execute(sql, (
            1,                  # Default user ID
            city,
            disaster_type,
            workers,
            total_time
        ))

        conn.commit()

        return jsonify({
            "status": "success",
            "message": "Recovery report saved successfully!"
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


# -------------------------------
# Run Server
# -------------------------------
if __name__ == "__main__":
    app.run(debug=True)