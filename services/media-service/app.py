import os
from flask import Flask, jsonify, request

app = Flask(__name__)

PORT = int(os.getenv("PORT", "4004"))
media_store = []


@app.get("/health")
def health():
    return jsonify({"service": "media-service", "status": "ok"})


@app.get("/media")
def list_media():
    return jsonify({"media": media_store})


@app.get("/media/<media_id>")
def get_media(media_id):
    media = next((item for item in media_store if item["id"] == media_id), None)
    if not media:
        return jsonify({"error": "Media not found"}), 404
    return jsonify({"media": media})


@app.post("/media")
def create_media():
    payload = request.get_json(force=True)
    if not payload.get("ownerId") or not payload.get("url") or not payload.get("type"):
        return jsonify({"error": "ownerId, url, and type are required"}), 400

    media = {
        "id": f"media-{len(media_store) + 1}",
        "ownerId": payload["ownerId"],
        "url": payload["url"],
        "type": payload["type"],
    }
    media_store.append(media)
    return jsonify({"media": media}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT)
