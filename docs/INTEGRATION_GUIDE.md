# Fitness Tracker Integration Guide

## Overview

This document describes the complete integration between the fitness tracking system (camera → pose estimation → exercise logic → backend database).

## Architecture

```
┌─────────────┐
│   Camera    │
│   Input     │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│  Pose Estimation    │
│  (MediaPipe)        │
│  - estimation.py    │
│  - angle_calc.py    │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Exercise Logic     │
│  - squat.py         │
│  - push_up.py       │
│  - hammer_curl.py   │
│  - chair_yoga.py    │
│  - breathing.py     │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Backend API        │
│  - exercise_api.py  │
│  - database.py      │
└─────────────────────┘
```

## Data Flow

### 1. Camera → Pose Estimation

**File**: `fitness/pose_estimation/estimation.py`

```python
from pose_estimation.estimation import PoseEstimator

pose_estimator = PoseEstimator()
results = pose_estimator.estimate_pose(frame, exercise_type)
```

**Output**: MediaPipe pose landmarks (33 keypoints)

### 2. Pose Estimation → Exercise Logic

**Files**: `fitness/exercises/*.py`

Each exercise class inherits from `BaseExercise` and implements:

```python
from exercises.base_exercise import BaseExercise

class Squat(BaseExercise):
    def track(self, landmarks, frame) -> Dict:
        # Extract landmarks
        # Calculate angles
        # Analyze form
        # Count reps
        # Return results
        return self.get_result_dict(...)
```

**Output**: Dictionary with exercise data
```python
{
    'exercise_name': 'Squat',
    'exercise_type': 'squat',
    'reps': 5,
    'stage': 'down',
    'form_score': 85.5,
    'warnings': ['Good form!'],
    'angle_left': 95.2,
    'angle_right': 93.8,
    'elapsed_time': 45.3
}
```

### 3. Exercise Logic → Backend Database

**Files**: 
- `fitness/api/backend_client.py` - API client
- `backend/exercise_api.py` - API endpoints
- `fitness/db/database.py` - Database operations

#### Starting a Workout

```python
from api.backend_client import get_backend_client

client = get_backend_client()
workout = client.start_workout(user_id=1, exercise_type='squat')
workout_id = workout['workout_id']
```

#### Logging Exercise Sets

```python
set_data = {
    'set_number': 1,
    'reps_completed': 10,
    'reps_target': 10,
    'avg_form_score': 85.5,
    'angles_data': {'left': 95.2, 'right': 93.8},
    'stage_transitions': ['up', 'down', 'up', ...]
}

client.log_exercise_set(workout_id, set_data)
```

#### Logging Individual Reps

```python
rep_data = {
    'rep_number': 1,
    'form_score': 87.0,
    'angles': {'left': 95.2, 'right': 93.8},
    'warnings': ['Good depth!'],
    'duration_ms': 2500
}

client.log_rep(workout_id, rep_data)
```

#### Completing Workout

```python
client.complete_workout(workout_id, duration_seconds=180)
```

## Database Schema

### Tables

#### users
- `id` - Primary key
- `email` - Unique email
- `name` - User name
- `created_at` - Timestamp

#### exercises
- `id` - Primary key
- `name` - Exercise name
- `exercise_type` - Type identifier (squat, push_up, etc.)
- `description` - Exercise description
- `target_muscles` - JSON array
- `difficulty` - beginner/intermediate/advanced
- `default_reps` - Default rep count
- `default_sets` - Default set count
- `instructions` - JSON array

#### workouts
- `id` - Primary key
- `user_id` - Foreign key to users
- `exercise_id` - Foreign key to exercises
- `started_at` - Start timestamp
- `completed_at` - Completion timestamp
- `duration_seconds` - Total duration
- `status` - in_progress/completed

#### exercise_stats
- `id` - Primary key
- `workout_id` - Foreign key to workouts
- `exercise_id` - Foreign key to exercises
- `set_number` - Set number
- `reps_completed` - Reps completed
- `reps_target` - Target reps
- `avg_form_score` - Average form score
- `angles_data` - JSON object with angle measurements
- `stage_transitions` - JSON array of stage changes

#### rep_details
- `id` - Primary key
- `stat_id` - Foreign key to exercise_stats
- `rep_number` - Rep number
- `form_score` - Form score for this rep
- `angles` - JSON object with angles
- `warnings` - JSON array of warnings
- `duration_ms` - Rep duration in milliseconds

## API Endpoints

### User Management

- `POST /api/users` - Create user
- `GET /api/users/{user_id}` - Get user
- `GET /api/users/{user_id}/stats` - Get user stats
- `GET /api/users/{user_id}/workouts` - Get workout history

### Exercise Catalog

- `POST /api/exercises` - Create exercise
- `GET /api/exercises` - List all exercises
- `GET /api/exercises/{exercise_id}` - Get exercise by ID
- `GET /api/exercises/type/{exercise_type}` - Get exercise by type

### Workout Tracking

- `POST /api/workouts/start` - Start workout
- `POST /api/workouts/{workout_id}/sets` - Log set
- `POST /api/workouts/{workout_id}/reps` - Log rep
- `POST /api/workouts/{workout_id}/complete` - Complete workout
- `GET /api/workouts/{workout_id}` - Get workout details
- `GET /api/workouts/{workout_id}/summary` - Get workout summary

## Setup Instructions

### 1. Initialize Database

```bash
cd backend
python init_exercises.py
```

This creates the database and populates it with default exercises.

### 2. Start Backend Server

```bash
cd backend
uvicorn main:app --reload --port 8000
```

The backend API will be available at `http://localhost:8000`

### 3. Run Fitness Tracker

```bash
cd fitness
python app.py
```

The Flask app will be available at `http://localhost:5000`

## Exercise Implementation Guide

### Creating a New Exercise

1. **Create exercise class** in `fitness/exercises/your_exercise.py`:

```python
from exercises.base_exercise import BaseExercise
from typing import Dict, List

class YourExercise(BaseExercise):
    def __init__(self):
        super().__init__("Your Exercise", "your_exercise")
        # Add exercise-specific thresholds
    
    def get_required_landmarks(self) -> List[int]:
        return [11, 12, 13, 14]  # Required landmark indices
    
    def track(self, landmarks, frame) -> Dict:
        # Implement tracking logic
        # Extract landmarks
        # Calculate angles
        # Analyze form
        # Update counter and stage
        return self.get_result_dict(...)
```

2. **Add to pose estimator** in `fitness/pose_estimation/estimation.py`:

```python
def estimate_pose(self, frame, exercise_type):
    # ... existing code ...
    if exercise_type == "your_exercise":
        self.draw_your_exercise_lines(frame, results.pose_landmarks.landmark)
```

3. **Register in database**:

```python
db.create_exercise(
    name='Your Exercise',
    exercise_type='your_exercise',
    description='...',
    target_muscles=['...'],
    default_reps=10,
    default_sets=3,
    instructions=[...]
)
```

## Common Issues and Solutions

### Issue: Landmarks not detected
**Solution**: Ensure good lighting and full body visibility in camera frame

### Issue: Rep counting inaccurate
**Solution**: Adjust angle thresholds in exercise class

### Issue: Backend connection failed
**Solution**: Verify backend server is running on correct port

### Issue: Database locked
**Solution**: Close other connections to the database file

## Variable Naming Conventions

- **Landmarks**: `shoulder_left`, `elbow_right`, `hip_center`
- **Angles**: `angle_left`, `angle_right`, `avg_angle`
- **Stages**: `"up"`, `"down"`, `"hold"`, `"rest"`
- **Scores**: `form_score` (0-100)
- **Counters**: `counter`, `reps`, `set_number`

## Testing

### Test Exercise Tracking

```python
from exercises.squat import Squat
import cv2

squat = Squat()
cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    # Get pose landmarks...
    result = squat.track(landmarks, frame)
    print(f"Reps: {result['reps']}, Score: {result['form_score']}")
```

### Test Backend API

```bash
# Create user
curl -X POST http://localhost:8000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'

# Start workout
curl -X POST http://localhost:8000/api/workouts/start \
  -H "Content-Type: application/json" \
  -d '{"user_id":1,"exercise_type":"squat"}'
```

## Performance Optimization

1. **Use pose instance caching** - Reuse MediaPipe pose instance
2. **Batch database writes** - Log multiple reps at once
3. **Async API calls** - Don't block exercise tracking
4. **Frame skipping** - Process every Nth frame for better performance

## Future Enhancements

- Real-time form correction feedback
- Video recording and playback
- Social features and leaderboards
- AI-powered form analysis
- Mobile app integration
- Wearable device support
