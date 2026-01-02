# System Architecture Diagrams

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                            │
│  ┌──────────────────┐              ┌──────────────────┐         │
│  │  React Native    │              │   Flask Web      │         │
│  │  Mobile App      │              │   Interface      │         │
│  │  (Components/)   │              │  (fitness/app.py)│         │
│  └────────┬─────────┘              └────────┬─────────┘         │
└───────────┼──────────────────────────────────┼──────────────────┘
            │                                  │
            └──────────────┬───────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────────┐
│                    PROCESSING LAYER                               │
│  ┌────────────────────────────────────────────────────────┐     │
│  │           Pose Estimation Module                       │     │
│  │  ┌──────────────────┐    ┌──────────────────┐        │     │
│  │  │  estimation.py   │───▶│ angle_calc.py    │        │     │
│  │  │  (MediaPipe)     │    │  (Math Utils)    │        │     │
│  │  └──────────────────┘    └──────────────────┘        │     │
│  └────────────────┬───────────────────────────────────────┘     │
│                   │                                              │
│  ┌────────────────▼───────────────────────────────────────┐     │
│  │           Exercise Logic Layer                         │     │
│  │  ┌──────────────────────────────────────────────┐     │     │
│  │  │  base_exercise.py (Abstract Base)            │     │     │
│  │  └──────────────┬───────────────────────────────┘     │     │
│  │                 │                                      │     │
│  │  ┌──────────────┼──────────────┬──────────────┐      │     │
│  │  │              │               │              │      │     │
│  │  ▼              ▼               ▼              ▼      │     │
│  │ squat.py    push_up.py    hammer_curl.py  chair_yoga │     │
│  │                                                        │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │
┌───────────────────▼──────────────────────────────────────────────┐
│                    API CLIENT LAYER                               │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  backend_client.py                                     │     │
│  │  - HTTP requests                                       │     │
│  │  - Session management                                  │     │
│  │  - Error handling                                      │     │
│  └────────────────┬───────────────────────────────────────┘     │
└───────────────────┼──────────────────────────────────────────────┘
                    │ HTTP/REST
┌───────────────────▼──────────────────────────────────────────────┐
│                    BACKEND LAYER                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  FastAPI Server (main.py + exercise_api.py)           │     │
│  │  ┌──────────────┬──────────────┬──────────────┐      │     │
│  │  │ User API     │ Exercise API │ Workout API  │      │     │
│  │  └──────────────┴──────────────┴──────────────┘      │     │
│  └────────────────┬───────────────────────────────────────┘     │
│                   │                                              │
│  ┌────────────────▼───────────────────────────────────────┐     │
│  │  Database Layer (database.py)                          │     │
│  │  ┌──────────────────────────────────────────────┐     │     │
│  │  │  SQLite Database (fitness_tracker.db)        │     │     │
│  │  │  ┌────────┬─────────┬─────────┬──────────┐  │     │     │
│  │  │  │ users  │exercises│workouts │   stats  │  │     │     │
│  │  │  └────────┴─────────┴─────────┴──────────┘  │     │     │
│  │  └──────────────────────────────────────────────┘     │     │
│  └────────────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow Sequence

```
┌────────┐     ┌──────────┐     ┌──────────┐     ┌─────────┐     ┌──────────┐
│ Camera │────▶│  Pose    │────▶│ Exercise │────▶│   API   │────▶│ Database │
│        │     │Estimator │     │  Logic   │     │ Client  │     │          │
└────────┘     └──────────┘     └──────────┘     └─────────┘     └──────────┘
   Frame         Landmarks        Results          HTTP            Persisted
  (numpy)       (33 points)      (dict)          Request            Data
```

## Exercise Tracking Flow

```
START
  │
  ▼
┌─────────────────┐
│ Capture Frame   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Detect Pose     │ MediaPipe
│ (33 landmarks)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Extract Key     │ shoulder, elbow,
│ Landmarks       │ hip, knee, etc.
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Calculate       │ shoulder-hip-knee
│ Angles          │ angle, etc.
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Analyze Form    │ depth, symmetry,
│                 │ alignment
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Update Stage    │ up → down → up
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Count Reps      │ stage transition
│                 │ detection
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Generate        │ warnings, score
│ Feedback        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Return Result   │ {reps, stage,
│ Dictionary      │  score, warnings}
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Send to Backend │ HTTP POST
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Store in DB     │ workout_stats
│                 │
└─────────────────┘
```

## Database Schema Relationships

```
┌─────────────┐
│    users    │
│─────────────│
│ id (PK)     │
│ email       │
│ name        │
└──────┬──────┘
       │
       │ 1:N
       │
       ▼
┌─────────────┐         ┌──────────────┐
│  workouts   │    N:1  │  exercises   │
│─────────────│◀────────│──────────────│
│ id (PK)     │         │ id (PK)      │
│ user_id(FK) │         │ name         │
│ exercise_id │         │ type         │
│ started_at  │         │ description  │
│ completed_at│         └──────────────┘
│ duration    │
└──────┬──────┘
       │
       │ 1:N
       │
       ▼
┌─────────────────┐
│ exercise_stats  │
│─────────────────│
│ id (PK)         │
│ workout_id (FK) │
│ set_number      │
│ reps_completed  │
│ avg_form_score  │
│ angles_data     │
└──────┬──────────┘
       │
       │ 1:N
       │
       ▼
┌─────────────────┐
│  rep_details    │
│─────────────────│
│ id (PK)         │
│ stat_id (FK)    │
│ rep_number      │
│ form_score      │
│ angles          │
│ warnings        │
│ duration_ms     │
└─────────────────┘
```

## API Endpoint Structure

```
/api
├── /users
│   ├── POST   /                    Create user
│   ├── GET    /{user_id}           Get user
│   ├── GET    /{user_id}/stats     Get stats
│   └── GET    /{user_id}/workouts  Get history
│
├── /exercises
│   ├── POST   /                    Create exercise
│   ├── GET    /                    List all
│   ├── GET    /{exercise_id}       Get by ID
│   └── GET    /type/{type}         Get by type
│
└── /workouts
    ├── POST   /start               Start workout
    ├── POST   /{id}/sets           Log set
    ├── POST   /{id}/reps           Log rep
    ├── POST   /{id}/complete       Complete
    ├── GET    /{id}                Get workout
    └── GET    /{id}/summary        Get summary
```

## Exercise Class Hierarchy

```
┌──────────────────────┐
│   BaseExercise       │
│  (Abstract Base)     │
│──────────────────────│
│ + track()            │
│ + get_required_...() │
│ + calculate_angle()  │
│ + draw_line()        │
│ + validate_...()     │
│ + get_result_dict()  │
└──────────┬───────────┘
           │
           │ Inherits
           │
    ┌──────┴──────┬──────────┬──────────┐
    │             │          │          │
    ▼             ▼          ▼          ▼
┌────────┐  ┌─────────┐ ┌────────┐ ┌──────────┐
│ Squat  │  │ PushUp  │ │Hammer  │ │ChairYoga │
│        │  │         │ │Curl    │ │          │
└────────┘  └─────────┘ └────────┘ └──────────┘
```

## Module Dependencies

```
fitness/
│
├── db/
│   └── database.py ──────────┐
│                             │
├── api/                      │
│   └── backend_client.py ────┼──▶ HTTP ──▶ backend/
│                             │
├── exercises/                │
│   ├── base_exercise.py      │
│   ├── squat.py ─────────────┤
│   └── push_up.py ───────────┤
│                             │
├── pose_estimation/          │
│   ├── estimation.py         │
│   └── angle_calculation.py  │
│                             │
├── utils/                    │
│   ├── exercise_helpers.py   │
│   └── drawing_utils.py      │
│                             │
└── app.py ───────────────────┘
         Uses all modules
```

## Request/Response Flow

```
Client Request
     │
     ▼
┌─────────────────┐
│  Flask/FastAPI  │
│  Route Handler  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Validation     │ Pydantic Models
│  (Pydantic)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Business Logic │ Exercise tracking,
│                 │ form analysis
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Database       │ SQLite operations
│  Operations     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Format         │ JSON response
│  Response       │
└────────┬────────┘
         │
         ▼
    Client Response
```

## Workout Session Lifecycle

```
┌──────────────┐
│ User selects │
│  exercise    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ POST /start  │ Create workout record
└──────┬───────┘ status: in_progress
       │
       ▼
┌──────────────┐
│ Perform reps │ Camera tracking
└──────┬───────┘ Real-time feedback
       │
       ▼
┌──────────────┐
│ Complete set │ POST /sets
└──────┬───────┘ Log set data
       │
       ▼
┌──────────────┐
│ Rest period  │ Optional
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Repeat sets  │ Loop
└──────┬───────┘
       │
       ▼
┌──────────────┐
│POST /complete│ Update workout
└──────┬───────┘ status: completed
       │
       ▼
┌──────────────┐
│ View summary │ GET /summary
└──────────────┘ Stats & analytics
```

## Error Handling Flow

```
┌─────────────┐
│   Request   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Validation  │
└──────┬──────┘
       │
       ├─ Invalid ──▶ 400 Bad Request
       │
       ▼ Valid
┌─────────────┐
│  Process    │
└──────┬──────┘
       │
       ├─ Not Found ──▶ 404 Not Found
       │
       ├─ Auth Error ──▶ 401 Unauthorized
       │
       ├─ Server Error ──▶ 500 Internal Error
       │
       ▼ Success
┌─────────────┐
│  Response   │ 200 OK / 201 Created
└─────────────┘
```

---

These diagrams provide a visual understanding of the system architecture, data flow, and component relationships.
