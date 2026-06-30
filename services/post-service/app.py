import os
import requests
from flask import Flask, jsonify, request

app = Flask(__name__)

PORT = int(os.getenv("PORT", "4003"))
MEDIA_SERVICE_URL = os.getenv("MEDIA_SERVICE_URL", "http://localhost:4004")
posts = []


@app.get("/health")
def health():
    return jsonify({"service": "post-service", "status": "ok"})


@app.get("/posts")
def list_posts():
    return jsonify({"posts": posts})


@app.get("/posts/<post_id>")
def get_post(post_id):
    post = next((item for item in posts if item["id"] == post_id), None)
    if not post:
        return jsonify({"error": "Post not found"}), 404
    return jsonify({"post": post})


@app.get("/posts/by-user/<user_id>")
def get_posts_by_user(user_id):
    user_posts = [item for item in posts if item["authorId"] == user_id]
    return jsonify({"posts": user_posts})


@app.post("/posts")
def create_post():
    payload = request.get_json(force=True)
    author_id = payload.get("authorId")
    content = payload.get("content")
    media_ids = payload.get("mediaIds", [])

    if not author_id or not content:
        return jsonify({"error": "authorId and content are required"}), 400

    for media_id in media_ids:
        response = requests.get(f"{MEDIA_SERVICE_URL}/media/{media_id}", timeout=3)
        if response.status_code != 200:
            return jsonify({"error": f"Referenced media {media_id} was not found"}), 400

    post = {
        "id": f"post-{len(posts) + 1}",
        "authorId": author_id,
        "content": content,
        "mediaIds": media_ids,
    }
    posts.append(post)
    return jsonify({"post": post}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT)
