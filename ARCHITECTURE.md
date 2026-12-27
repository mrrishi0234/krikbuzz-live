# Krikbuzz Live – Architecture

## 1. System Overview

Krikbuzz Live is a mobile-first, real-time cricket match centre. It provides live match updates, ball-by-ball events, AI-powered match insights, predictions, leaderboard, and fan chat.

The application follows a client-server architecture with a React frontend and a Node.js backend.

## 2. High-Level Architecture

```mermaid
flowchart TD
    U[Users / Fans] --> C[React + Vite Client]
    C -->|HTTP REST API| S[Node.js + Express Server]
    C <-->|WebSocket| W[WebSocket Hub]
    S --> D[(SQLite Database)]
    W --> D
    S --> AI[AI Service]
    AI --> S
    S -->|Match and User Data| C
    W -->|Live Match Events| C
```

### Main Components

- **Frontend:** React and Vite provide the mobile-first user interface.
- **Backend API:** Node.js and Express handle authentication, match data, predictions, leaderboard, chat, and AI-related requests.
- **WebSocket Hub:** Native WebSocket (`ws`) delivers real-time match and chat events to connected clients.
- **Database:** SQLite with `better-sqlite3` and WAL mode provides persistent application data.
- **AI Service:** Supports AI-generated match commentary, match questions, and chat moderation.

## 3. Data Model

The application uses persistent storage for the following logical entities:

| Entity | Purpose |
|---|---|
| Users | Account and authentication information |
| Matches | Match details and current match state |
| Balls | Ordered ball-by-ball match events |
| Predictions | Fan predictions and scoring |
| Chat Messages | Messages sent by fans |
| Leaderboard | Prediction performance and rankings |

Relationships:

- A user can create multiple predictions and chat messages.
- A match contains multiple ball events.
- Predictions are associated with users and match overs.
- Leaderboard rankings are based on prediction performance.

## 4. Real-Time Event Flow

1. The backend generates or receives a match event.
2. The event is stored with a sequence number.
3. Connected clients receive the event through WebSocket.
4. Clients process events in sequence order.
5. Reconnecting clients request missed events using their last received sequence number.

This approach supports ordered event delivery and replay of missed updates.

## 5. API and Communication

The application uses REST APIs for request-response operations and WebSockets for real-time communication.

Key API responsibilities include:

- Authentication: signup and login.
- Matches: match details and ball history.
- Predictions: submit and retrieve predictions.
- Leaderboard: retrieve rankings.
- Chat: send and retrieve fan messages.
- Ask the Match: answer questions using stored match data.
- Admin simulation: control demo match simulation.
- Health: backend health status.

WebSocket connections use the match ID and last received sequence number to support match-specific updates and replay.

## 6. AI Integration

AI capabilities are designed to support:

- Ball-by-ball commentary.
- Match-related question answering.
- Fan chat moderation.

AI processing should not block the delivery of core match events. Match-related answers should use available stored match information as their context.

## 7. Technology Trade-offs

| Technology / Decision | Reason |
|---|---|
| React + Vite | Fast frontend development and responsive UI |
| Node.js + Express | Lightweight API and backend services |
| Native WebSocket | Real-time two-way communication |
| SQLite | Simple persistent storage for the demo application |
| WAL mode | Better read/write concurrency for SQLite |
| REST + WebSocket | Separates normal API requests from live events |

### Scaling Considerations

For larger audiences, the architecture can be extended with:

- Redis Pub/Sub for distributing events across multiple backend instances.
- A dedicated message queue for background AI processing.
- A production-grade database for higher concurrent write workloads.
- Horizontal backend scaling and load balancing.
- Load testing and monitoring for connection and event-delivery performance.

## 8. Limitations and Future Improvements

- Add automated integration and load tests.
- Improve monitoring and error reporting.
- Add Redis-based event distribution for multiple server instances.
- Strengthen production database and deployment reliability.
- Improve AI response latency and resilience.

---

**Note:** This document describes the application's high-level architecture. Exact database columns, indexes, and implementation details should be kept aligned with the source code.
