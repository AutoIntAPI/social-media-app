import os
import requests
from flask import Flask, jsonify

app = Flask(__name__)

PORT = int(os.getenv("PORT", "4006"))
SOCIAL_GRAPH_SERVICE_URL = os.getenv("SOCIAL_GRAPH_SERVICE_URL", "http://localhost:4005")
POST_SERVICE_URL = os.getenv("POST_SERVICE_URL", "http://localhost:4003")


@app.get("/health")
def health():
    return jsonify({"service": "feed-service", "status": "ok"})


@app.get("/feed/<user_id>")
def get_feed(user_id):
    try:
        graph_response = requests.get(
            f"{SOCIAL_GRAPH_SERVICE_URL}/users/{user_id}/following", timeout=3
        )
        graph_response.raise_for_status()
        following = graph_response.json().get("following", [])

        posts = []
        for relationship in following:
            author_id = relationship["followingId"]
            response = requests.get(f"{POST_SERVICE_URL}/posts/by-user/{author_id}", timeout=3)
            response.raise_for_status()
            posts.extend(response.json().get("posts", []))

        return jsonify({"userId": user_id, "feed": posts})
    except requests.RequestException as exc:
        return jsonify({"error": "Feed aggregation failed", "details": str(exc)}), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT)
