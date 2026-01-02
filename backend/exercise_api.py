"""
Exercise tracking API endpoints for the backend
Handles workout sessions, exercise stats, and user progress
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import sys
import os

# Add fitness directory to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'fitness'))

from db.database import get_database

router = APIRouter(prefix="/api", tags=["exercises"])


# Pydantic models
class UserCreate(BaseModel):
    email: str
    name: str


class ExerciseCreate(BaseModel):
    name: str
    exercise_type: str
    description: Optional[str] = ""
    target_muscles: List[str] = []
    difficulty: str = "beginner"
    default_reps: int = 10
    default_sets: int = 3
    instructions: List[str] = []


class WorkoutStart(BaseModel):
    user_id: int
    exercise_type: str


class SetData(BaseModel):
    set_number: int
    reps_completed: int
    reps_target: int
    avg_form_score: float
    angles_data: Optional[Dict] = {}
    stage_transitions: Optional[List[str]] = []


class RepData(BaseModel):
    rep_number: int
    form_score: float
    angles: Dict
    warnings: List[str]
    duration_ms: int


class WorkoutComplete(BaseModel):
    duration_seconds: int


# User endpoints
@router.post("/users")
async def create_user(user: UserCreate):
    """Create a new user"""
    db = get_database()
    
    # Check if user exists
    existing = db.get_user_by_email(user.email)
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
    
    user_id = db.create_user(user.email, user.name)
    return {"user_id": user_id, "email": user.email, "name": user.name}


@router.get("/users/{user_id}")
async def get_user(user_id: int):
    """Get user by ID"""
    db = get_database()
    user = db.get_user(user_id)
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user


@router.get("/users/{user_id}/stats")
async def get_user_stats(user_id: int):
    """Get user workout statistics"""
    db = get_database()
    
    # Verify user exists
    user = db.get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    stats = db.get_user_stats(user_id)
    return stats


@router.get("/users/{user_id}/workouts")
async def get_workout_history(user_id: int, limit: int = 10):
    """Get user workout history"""
    db = get_database()
    
    # Verify user exists
    user = db.get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    history = db.get_user_workout_history(user_id, limit)
    return history


# Exercise endpoints
@router.post("/exercises")
async def create_exercise(exercise: ExerciseCreate):
    """Create a new exercise in the catalog"""
    db = get_database()
    
    exercise_id = db.create_exercise(
        name=exercise.name,
        exercise_type=exercise.exercise_type,
        description=exercise.description,
        target_muscles=exercise.target_muscles,
        difficulty=exercise.difficulty,
        default_reps=exercise.default_reps,
        default_sets=exercise.default_sets,
        instructions=exercise.instructions
    )
    
    return {"exercise_id": exercise_id, "name": exercise.name}


@router.get("/exercises")
async def list_exercises():
    """List all available exercises"""
    db = get_database()
    exercises = db.list_exercises()
    return exercises


@router.get("/exercises/{exercise_id}")
async def get_exercise(exercise_id: int):
    """Get exercise by ID"""
    db = get_database()
    exercise = db.get_exercise(exercise_id)
    
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    
    return exercise


@router.get("/exercises/type/{exercise_type}")
async def get_exercise_by_type(exercise_type: str):
    """Get exercise by type"""
    db = get_database()
    exercise = db.get_exercise_by_type(exercise_type)
    
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    
    return exercise


# Workout endpoints
@router.post("/workouts/start")
async def start_workout(workout: WorkoutStart):
    """Start a new workout session"""
    db = get_database()
    
    # Verify user exists
    user = db.get_user(workout.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get or create exercise
    exercise = db.get_exercise_by_type(workout.exercise_type)
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    
    workout_id = db.start_workout(workout.user_id, exercise['id'])
    
    return {
        "workout_id": workout_id,
        "user_id": workout.user_id,
        "exercise": exercise,
        "started_at": datetime.now().isoformat()
    }


@router.post("/workouts/{workout_id}/sets")
async def log_set(workout_id: int, set_data: SetData):
    """Log a completed exercise set"""
    db = get_database()
    
    # Verify workout exists
    workout = db.get_workout(workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    stat_id = db.log_exercise_set(
        workout_id=workout_id,
        exercise_id=workout['exercise_id'],
        set_number=set_data.set_number,
        reps_completed=set_data.reps_completed,
        reps_target=set_data.reps_target,
        avg_form_score=set_data.avg_form_score,
        angles_data=set_data.angles_data,
        stage_transitions=set_data.stage_transitions
    )
    
    return {"stat_id": stat_id, "set_number": set_data.set_number}


@router.post("/workouts/{workout_id}/reps")
async def log_rep(workout_id: int, rep_data: RepData):
    """Log individual rep data"""
    db = get_database()
    
    # Verify workout exists
    workout = db.get_workout(workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    # Get the latest stat_id for this workout
    stats = db.get_exercise_stats_summary(workout_id)
    if not stats:
        raise HTTPException(status_code=400, detail="No sets logged yet")
    
    stat_id = stats[-1]['id']
    
    rep_id = db.log_rep_detail(
        stat_id=stat_id,
        rep_number=rep_data.rep_number,
        form_score=rep_data.form_score,
        angles=rep_data.angles,
        warnings=rep_data.warnings,
        duration_ms=rep_data.duration_ms
    )
    
    return {"rep_id": rep_id, "rep_number": rep_data.rep_number}


@router.post("/workouts/{workout_id}/complete")
async def complete_workout(workout_id: int, completion: WorkoutComplete):
    """Mark workout as completed"""
    db = get_database()
    
    # Verify workout exists
    workout = db.get_workout(workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    db.complete_workout(workout_id, completion.duration_seconds)
    
    # Get summary
    stats = db.get_exercise_stats_summary(workout_id)
    total_reps = sum(s['reps_completed'] for s in stats)
    avg_score = sum(s['avg_form_score'] for s in stats) / len(stats) if stats else 0
    
    return {
        "workout_id": workout_id,
        "status": "completed",
        "duration_seconds": completion.duration_seconds,
        "total_sets": len(stats),
        "total_reps": total_reps,
        "avg_form_score": round(avg_score, 2)
    }


@router.get("/workouts/{workout_id}")
async def get_workout(workout_id: int):
    """Get workout details"""
    db = get_database()
    
    workout = db.get_workout(workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    # Get stats
    stats = db.get_exercise_stats_summary(workout_id)
    
    return {
        "workout": workout,
        "stats": stats
    }


@router.get("/workouts/{workout_id}/summary")
async def get_workout_summary(workout_id: int):
    """Get workout summary with detailed stats"""
    db = get_database()
    
    workout = db.get_workout(workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    stats = db.get_exercise_stats_summary(workout_id)
    
    total_reps = sum(s['reps_completed'] for s in stats)
    avg_score = sum(s['avg_form_score'] for s in stats) / len(stats) if stats else 0
    
    return {
        "workout_id": workout_id,
        "exercise_name": workout['exercise_name'],
        "exercise_type": workout['exercise_type'],
        "started_at": workout['started_at'],
        "completed_at": workout.get('completed_at'),
        "duration_seconds": workout.get('duration_seconds', 0),
        "status": workout['status'],
        "total_sets": len(stats),
        "total_reps": total_reps,
        "avg_form_score": round(avg_score, 2),
        "sets": stats
    }
