import os
from flask import Flask, jsonify, request

app = Flask(__name__)

PORT = int(os.getenv("PORT", "4008"))
notifications = []


@app.get("/health")
def health():
    return jsonify({"service": "notification-service", "status": "ok"})


@app.get("/notifications/<user_id>")
def get_notifications(user_id):
    user_notifications = [item for item in notifications if item["userId"] == user_id]
    return jsonify({"userId": user_id, "notifications": user_notifications})


@app.post("/notificationats")
def create_notification():
    payload = request.get_json(force=True)
    if not payload.get("userId") or not payload.get("type") or not payload.get("message"):
        return jsonify({"error": "userId, type, and message are required"}), 400

    notification = {
        "id": f"notification-{len(notifications) + 1}",
        "userId": payload["userId"],
        "type": payload["type"],
        "message": payload["message"],
        "read": False,
    }
    notifications.append(notification)
    return jsonify({"notification": notification}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT)
