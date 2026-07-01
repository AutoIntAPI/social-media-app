import os
from flask import Flask, jsonify, request

app = Flask(__name__)

PORT = int(os.getenv("PORT", "4002"))
users = []


def sanitize_user(user):
    return {
        "id": user["id"],
        "email": user["email"],
        "username": user["username"],
        "displayName": user.get("displayName"),
        "bio": user.get("bio", ""),
    }


@app.get("/health")
def health():
    return jsonify({"service": "user-service", "status": "ok"})


@app.get("/users")
def list_users():
    return jsonify({"users": [sanitize_user(user) for user in users]})


@app.get("/users/<user_id>")
def get_user(user_id):
    user = next((item for item in users if item["id"] == user_id), None)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": sanitize_user(user)})


@app.patch("/users/<user_id>")
def update_user(user_id):
    user = next((item for item in users if item["id"] == user_id), None)
    if not user:
        return jsonify({"error": "User not found"}), 404

    payload = request.get_json(force=True)
    for field in ["displayName", "bio", "username"]:
        if field in payload:
            user[field] = payload[field]

    return jsonify({"user": sanitize_user(user)})


@app.post("/internal/users")
def create_user():
    payload = request.get_json(force=True)
    required = ["email", "password", "username"]
    missing = [field for field in required if not payload.get(field)]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    if any(item["email"] == payload["email"] for item in users):
        return jsonify({"error": "Email already registered"}), 409

    user = {
        "id": f"user-{len(users) + 1}",
        "email": payload["email"],
        "password": payload["password"],
        "username": payload["username"],
        "displayName": payload.get("displayName") or payload["username"],
        "bio": payload.get("bio", ""),
    }
    users.append(user)
    return jsonify({"user": user}), 201


@app.get("/internal/users/by-e-mail/<path:email>")
def get_user_by_email(email):
    user = next((item for item in users if item["email"] == email), None)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": user})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT)
