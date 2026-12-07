
# Factory Logistics & Bay Interlock System

A factory traffic management and safety interlock system designed to coordinate vehicle movement through shared internal corridors and junctions.

The system provides junction monitoring, vehicle telemetry, signal phase control, controller simulation, operator commands, and persistent audit history.

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite |
| ORM | Prisma |
| Testing | Vitest |
| Architecture | Layered architecture with framework-independent domain logic |

## 2. Architecture

The application separates transport, business logic, persistence, and controller communication.

```text
Frontend (Next.js Operator Dashboard)
                |
                v
        REST API (Express)
                |
       +--------+---------+
       |        |         |
       v        v         v
   Junction  Telemetry  Commands
   Service   Service    Service
       |        |         |
       +--------+---------+
                |
                v
       Domain Logic Engine
       - Signal State Machine
       - Safety Validator
       - Vehicle Scheduler
       - Fail-Safe Rules
                |
        +-------+-------+
        |               |
        v               v
   Prisma / SQLite   Controller Adapter
                     (Simulated PLC)
```

### Main directories

- `frontend/` - Operator dashboard and monitoring pages.
- `backend/` - Express API, controllers, services, and adapters.
- `domain/` - Framework-independent scheduling, state machine, and safety logic.
- `database/` - Database-related resources and configuration.
- `backend/prisma/` - Prisma schema and migrations.

## 3. Implemented Features

### Junction Management
- Create and list junctions dynamically.
- Retrieve individual junction details.
- Support multiple junction records.
- Track junction operating modes.

### Vehicle Telemetry
- Receive vehicle arrival and clearance events.
- Identify vehicles using unique vehicle codes.
- Track vehicle type, direction, event ID, sequence number, and timestamp.
- Prevent duplicate event IDs.
- Maintain vehicle queue entries.
- Reject invalid or out-of-order telemetry events.

### Signal State Machine

Signal transitions follow a controlled sequence:

```text
       ALL RED
          |
          v
        GREEN
          |
          v
        YELLOW
          |
          v
       ALL RED
          |
          v
   Next GREEN Phase
```

Configured phase durations:

| Phase | Duration |
|---|---:|
| GREEN | 10 seconds |
| YELLOW | 5 seconds |
| ALL RED | 2 seconds |

The state machine is implemented independently of Express and Next.js.

### Safety Invariants

The domain safety validator enforces:

1. NORTH/SOUTH and EAST/WEST must never be green simultaneously.
2. A transition must follow the configured phase sequence.
3. Commands request actions rather than allowing clients to submit arbitrary signal states.
4. Desired and actual controller signals are tracked separately.
5. Controller failures and signal mismatches can trigger FAIL_SAFE or DEGRADED modes.

### Controller Simulation

A simulated PLC/controller adapter provides:

- Signal command handling.
- Controller online/offline status.
- Acknowledgement responses.
- Signal mismatch simulation.
- Desired-versus-actual signal comparison.

The adapter can be replaced by a real PLC or industrial controller integration in a future implementation.

### Operator Controls

- Manual green-direction requests.
- Return-to-automatic command.
- Junction operating mode tracking.
- Controller signal phase advancement.

### Dashboard

The frontend provides:

- Live junction monitoring.
- Signal status for all four directions.
- Desired-versus-actual signal comparison.
- Vehicle queue counts.
- Junction operating modes.
- Controller synchronization status.
- Automatic dashboard refresh.

### Audit History

Persistent history is stored in SQLite through Prisma.

The history API provides:

- Vehicle arrival and clearance events.
- Vehicle and junction information.
- Signal changes for NORTH, SOUTH, EAST, and WEST.
- Desired and actual signal colors.
- Transition reasons and timestamps.

## 4. Vehicle Priority and Scheduling

The domain scheduler supports the following priority order:

| Vehicle Type | Priority |
|---|---:|
| Emergency | 1 |
| Truck | 2 |
| Forklift | 3 |
| Employee Vehicle | 4 |

Lower priority numbers represent higher priority.

The current scheduler uses a waiting-time adjustment:

```text
waitingBonus = min(waitingMinutes, 100)

score = priority * 100 - waitingBonus
```

The scheduler selects the vehicle with the lowest score, using arrival time as a tie-breaker.

**Implementation note:** The scheduler exists as domain logic but is not yet fully connected to automatic junction phase control. Production-grade starvation prevention and emergency preemption still require further integration and testing.

## 5. Operating Modes

| Mode | Description |
|---|---|
| AUTOMATIC | Normal automatic operating mode |
| MANUAL | Operator-controlled mode |
| DEGRADED | Desired and actual signals do not match |
| FAIL_SAFE | Controller failure or timeout condition |

The current implementation supports simulated mismatch and offline conditions.

## 6. API Endpoints

Base URL:

```text
http://localhost:5001
```

### Junctions

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/junctions` | Create a junction |
| GET | `/api/junctions` | List junctions |
| GET | `/api/junctions/:id` | Get junction details |

### Telemetry

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/telemetry/events` | Submit vehicle event |
| GET | `/api/telemetry/queue/:junctionId` | Get junction vehicle queue |

### Commands

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/commands` | Submit operator command |

### Controller

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/controller/junctions/:id/advance` | Advance signal phase |
| GET | `/api/controller/junctions/:id/state` | Get state machine state |
| GET | `/api/controller/junctions/:id/tracking` | Get desired and actual signals |
| POST | `/api/controller/mismatch` | Simulate signal mismatch |

### History

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/history` | Retrieve vehicle and signal history |

Example:

```bash
curl "http://localhost:5001/api/history?limit=10"
```

## 7. Database Design

The Prisma schema includes the following main models:

- `Junction` - Junction information and operating mode.
- `Vehicle` - Vehicle identity and type.
- `TelemetryEvent` - Recorded vehicle events.
- `QueueEntry` - Vehicles currently waiting at junctions.
- `SignalHistory` - Desired and actual signal changes.

SQLite provides persistent storage for telemetry, queues, junctions, and audit history.

## 8. Installation and Setup

### Requirements

- Node.js
- npm

### Install dependencies

From the project root:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### Configure the database

Create or check `backend/.env`:

```env
DATABASE_URL="file:./dev.db"
```

### Generate Prisma client and migrate

```bash
cd backend
npx prisma generate
npx prisma migrate dev
cd ..
```

### Start the backend

```bash
npm run dev:backend
```

Backend:

```text
http://localhost:5001
```

### Start the frontend

Open another terminal in the project root:

```bash
npm run dev:frontend
```

Frontend:

```text
http://localhost:3000
```

## 9. Testing and Build

Run domain tests:

```bash
npx vitest run domain/tests
```

Build backend:

```bash
npm run build --prefix backend
```

Build frontend:

```bash
npm run build --prefix frontend
```

The domain test suite covers scheduling, signal state transitions, safety validation, junction management, and telemetry processing.

## 10. Concurrency and Reliability

The system maintains separate in-memory state machines and simulated controllers per junction.

The database provides persistent records for junctions, vehicles, telemetry, queues, and audit history.

Current limitations:

- State machine and simulated controller state are held in memory.
- Per-junction command serialization and database locking need further implementation.
- Crash recovery and restoration of active signal phases are not fully implemented.
- Automatic scheduling is not yet integrated with the controller.
- Real PLC communication and hardware acknowledgement timeouts are not implemented.
- Telemetry transaction and concurrency handling need further hardening.

These are important requirements before any real factory deployment.

## 11. Future Improvements

1. Integrate the scheduler with automatic signal control.
2. Implement emergency vehicle preemption.
3. Add robust starvation prevention.
4. Implement per-junction concurrency locking.
5. Persist and restore controller state after server restart.
6. Add real PLC/MQTT communication.
7. Implement controller timeout and delayed acknowledgement simulation.
8. Add stronger API validation and integration tests.
9. Add authentication, authorization, and operator audit identity.
10. Perform hardware-in-the-loop and safety validation.

## 12. AI and Development Tools

Development assistance and tools used:

- ChatGPT for implementation guidance, debugging, and documentation.
- TypeScript and Node.js development tools.
- Prisma for database access and migrations.
- Vitest for domain testing.
- Next.js for the operator interface.

All generated and assisted code should be reviewed and tested before production use.

## 13. Project Status

**Current status: Working prototype / academic project.**

Implemented and verified:
- Backend and frontend production builds.
- Domain test suite.
- Multiple junction records.
- Vehicle telemetry and queue tracking.
- Signal state machine and safety validation.
- Simulated controller acknowledgement and mismatch handling.
- Desired-versus-actual signal tracking.
- Persistent vehicle and signal audit history.
- Live dashboard integration.

This prototype demonstrates the core architecture and safety concepts. It is not certified or ready for direct control of real industrial traffic.
