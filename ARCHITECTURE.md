# Architecture

## Design Goals

- Keep service boundaries explicit and easy to extend.
- Demonstrate a monorepo layout with 8-10 services.
- Restrict inter-service communication to REST APIs only.
- Mix Python and Node.js while keeping each service independently deployable.

## System Diagram

```text
Clients
  |
  v
api-gateway:8080
  |
  +--> auth-service:4001 ------> user-service:4002
  +--> user-service:4002
  +--> post-service:4003 ------> media-service:4004
  +--> media-service:4004
  +--> social-graph-service:4005
  +--> feed-service:4006 ------> social-graph-service:4005
  |                         \--> post-service:4003
  +--> engagement-service:4007 -> notification-service:4008
  +--> notification-service:4008
  `--> search-service:4009 ----> user-service:4002
                            \--> post-service:4003
```

## Service Responsibilities

### 1. API Gateway
- Exposes the public API for web and mobile clients.
- Routes requests to backend services with lightweight proxy behavior.
- Hides internal service URLs from clients.

### 2. Auth Service
- Registers users and issues demo bearer tokens.
- Delegates user creation and lookup to `user-service`.

### 3. User Service
- Stores user identities and profile information.
- Offers public profile reads and internal lookup endpoints.

### 4. Post Service
- Creates and fetches posts.
- Validates attached media against `media-service`.

### 5. Media Service
- Stores media metadata and ownership details.
- Simulates upload registration for images and videos.

### 6. Social Graph Service
- Manages follow relationships.
- Exposes followers and following lists.

### 7. Feed Service
- Builds a user feed from followed accounts.
- Aggregates data from `social-graph-service` and `post-service`.

### 8. Engagement Service
- Handles likes and comments.
- Notifies `notification-service` after user interactions.

### 9. Notification Service
- Records notifications and exposes user notification feeds.
- Stays synchronous by receiving direct REST calls from other services.

### 10. Search Service
- Aggregates search results from users and posts.
- Acts as a dedicated read-oriented service boundary.

## Service Technology Choices

| Service | Language | Framework |
|---|---|---|
| api-gateway | Node.js | Express |
| auth-service | Node.js | Express |
| user-service | Python | Flask |
| post-service | Python | Flask |
| media-service | Python | Flask |
| social-graph-service | Node.js | Express |
| feed-service | Python | Flask |
| engagement-service | Node.js | Express |
| notification-service | Python | Flask |
| search-service | Node.js | Express |

## API Design Conventions

- JSON request and response bodies
- `/health` on every service
- clear resource-based routes such as `/users`, `/posts`, `/notifications`
- internal-only helper routes grouped under `/internal`

## Future Extensions

- Persist each service to its own database
- Add API auth verification in gateway and downstream services
- Introduce service discovery and config management
- Add CI, tests, rate limits, and observability
