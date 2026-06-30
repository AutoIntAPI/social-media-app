# Social Media App Monorepo

This repository contains a REST-only microservice architecture for a social media platform. Each service is independently runnable and owns a focused domain boundary while communicating with other services over HTTP/JSON only.

## Services

1. `api-gateway` - single client entry point and request routing
2. `auth-service` - registration, login, token issuance
3. `user-service` - user profile management
4. `post-service` - posts, timelines, media attachment references
5. `media-service` - media metadata and upload simulation
6. `social-graph-service` - follows, followers, following lists
7. `feed-service` - feed aggregation using REST calls
8. `engagement-service` - likes and comments
9. `notification-service` - in-app notification delivery
10. `search-service` - social search across users and posts

## Architecture Summary

- Communication style: synchronous REST APIs only
- Languages: Node.js and Python
- Persistence: in-memory demo stores per service
- Containerization: Docker and Docker Compose
- Entry point: `api-gateway` on port `8080`

## Repository Layout

```text
social-media-app/
|-- services/
|   |-- api-gateway/
|   |-- auth-service/
|   |-- user-service/
|   |-- post-service/
|   |-- media-service/
|   |-- social-graph-service/
|   |-- feed-service/
|   |-- engagement-service/
|   |-- notification-service/
|   `-- search-service/
|-- .env.example
|-- ARCHITECTURE.md
`-- docker-compose.yml
```

## Ports

| Service | Port |
|---|---:|
| api-gateway | 8080 |
| auth-service | 4001 |
| user-service | 4002 |
| post-service | 4003 |
| media-service | 4004 |
| social-graph-service | 4005 |
| feed-service | 4006 |
| engagement-service | 4007 |
| notification-service | 4008 |
| search-service | 4009 |

## Quick Start

```bash
docker compose up --build
```

Gateway examples:

```bash
curl http://localhost:8080/health

curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"ava@example.com\",\"password\":\"secret123\",\"username\":\"ava\"}"

curl -X POST http://localhost:8080/api/media \
  -H "Content-Type: application/json" \
  -d "{\"ownerId\":\"user-1\",\"url\":\"https://cdn.example.com/cat.png\",\"type\":\"image\"}"

curl -X POST http://localhost:8080/api/posts \
  -H "Content-Type: application/json" \
  -d "{\"authorId\":\"user-1\",\"content\":\"Hello world\",\"mediaIds\":[\"media-1\"]}"

curl http://localhost:8080/api/feed/user-1
```

## REST Communication Flows

- `api-gateway -> all services` for client traffic routing
- `auth-service -> user-service` for account bootstrap and identity lookup
- `post-service -> media-service` for media reference validation
- `feed-service -> social-graph-service` and `feed-service -> post-service` for home feed assembly
- `engagement-service -> notification-service` for comment and like notifications
- `search-service -> user-service` and `search-service -> post-service` for aggregated search

## Notes

- This is a scaffold for a social media microservice system, not a production-hardened implementation.
- Each service exposes a `/health` endpoint.
- All cross-service calls use HTTP requests directly. No message broker, gRPC, or shared database is used.
