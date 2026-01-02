"""
Database module for fitness tracking system
Handles all database operations for users, exercises, workouts, and stats
"""

import sqlite3
import json
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
from contextlib import contextmanager
import os


class FitnessDatabase:
    """Main database class for fitness tracking"""
    
    def __init__(self, db_path: str = "fitness_tracker.db"):
        self.db_path = db_path
        self.init_database()
    
    @contextmanager
    def get_connection(self):
        """Context manager for database connections"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def init_database(self):
        """Initialize database with required tables"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Users table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT UNIQUE NOT NULL,
                    name TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Exercises table - catalog of available exercises
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS exercises (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT UNIQUE NOT NULL,
                    exercise_type TEXT NOT NULL,
                    description TEXT,
                    target_muscles TEXT,
                    difficulty TEXT DEFAULT 'beginner',
                    default_reps INTEGER DEFAULT 10,
                    default_sets INTEGER DEFAULT 3,
                    instructions TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Workouts table - workout sessions
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS workouts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    exercise_id INTEGER NOT NULL,
                    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    completed_at TIMESTAMP,
                    duration_seconds INTEGER,
                    status TEXT DEFAULT 'in_progress',
                    FOREIGN KEY (user_id) REFERENCES users (id),
                    FOREIGN KEY (exercise_id) REFERENCES exercises (id)
                )
            """)
            
            # Exercise stats table - per-exercise performance data
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS exercise_stats (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    workout_id INTEGER NOT NULL,
                    exercise_id INTEGER NOT NULL,
                    set_number INTEGER NOT NULL,
                    reps_completed INTEGER NOT NULL,
                    reps_target INTEGER,
                    avg_form_score REAL,
                    angles_data TEXT,
                    stage_transitions TEXT,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (workout_id) REFERENCES workouts (id),
                    FOREIGN KEY (exercise_id) REFERENCES exercises (id)
                )
            """)
            
            # Rep details table - individual rep tracking
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS rep_details (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    stat_id INTEGER NOT NULL,
                    rep_number INTEGER NOT NULL,
                    form_score REAL,
                    angles TEXT,
                    warnings TEXT,
                    duration_ms INTEGER,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (stat_id) REFERENCES exercise_stats (id)
                )
            """)
            
            conn.commit()
    
    # User operations
    def create_user(self, email: str, name: str) -> int:
        """Create a new user"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO users (email, name) VALUES (?, ?)",
                (email, name)
            )
            return cursor.lastrowid
    
    def get_user(self, user_id: int) -> Optional[Dict]:
        """Get user by ID"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    def get_user_by_email(self, email: str) -> Optional[Dict]:
        """Get user by email"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    # Exercise operations
    def create_exercise(self, name: str, exercise_type: str, **kwargs) -> int:
        """Create a new exercise in the catalog"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Convert lists to JSON strings
            instructions = json.dumps(kwargs.get('instructions', []))
            target_muscles = json.dumps(kwargs.get('target_muscles', []))
            
            cursor.execute("""
                INSERT INTO exercises 
                (name, exercise_type, description, target_muscles, difficulty, 
                 default_reps, default_sets, instructions)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                name,
                exercise_type,
                kwargs.get('description', ''),
                target_muscles,
                kwargs.get('difficulty', 'beginner'),
                kwargs.get('default_reps', 10),
                kwargs.get('default_sets', 3),
                instructions
            ))
            return cursor.lastrowid
    
    def get_exercise(self, exercise_id: int) -> Optional[Dict]:
        """Get exercise by ID"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM exercises WHERE id = ?", (exercise_id,))
            row = cursor.fetchone()
            if row:
                exercise = dict(row)
                # Parse JSON fields
                exercise['target_muscles'] = json.loads(exercise.get('target_muscles', '[]'))
                exercise['instructions'] = json.loads(exercise.get('instructions', '[]'))
                return exercise
            return None
    
    def get_exercise_by_type(self, exercise_type: str) -> Optional[Dict]:
        """Get exercise by type"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM exercises WHERE exercise_type = ?", (exercise_type,))
            row = cursor.fetchone()
            if row:
                exercise = dict(row)
                exercise['target_muscles'] = json.loads(exercise.get('target_muscles', '[]'))
                exercise['instructions'] = json.loads(exercise.get('instructions', '[]'))
                return exercise
            return None
    
    def list_exercises(self) -> List[Dict]:
        """List all exercises"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM exercises ORDER BY name")
            rows = cursor.fetchall()
            exercises = []
            for row in rows:
                exercise = dict(row)
                exercise['target_muscles'] = json.loads(exercise.get('target_muscles', '[]'))
                exercise['instructions'] = json.loads(exercise.get('instructions', '[]'))
                exercises.append(exercise)
            return exercises
    
    # Workout operations
    def start_workout(self, user_id: int, exercise_id: int) -> int:
        """Start a new workout session"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO workouts (user_id, exercise_id, status)
                VALUES (?, ?, 'in_progress')
            """, (user_id, exercise_id))
            return cursor.lastrowid
    
    def complete_workout(self, workout_id: int, duration_seconds: int):
        """Mark workout as completed"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE workouts 
                SET completed_at = CURRENT_TIMESTAMP,
                    duration_seconds = ?,
                    status = 'completed'
                WHERE id = ?
            """, (duration_seconds, workout_id))
    
    def get_workout(self, workout_id: int) -> Optional[Dict]:
        """Get workout by ID"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT w.*, e.name as exercise_name, e.exercise_type
                FROM workouts w
                JOIN exercises e ON w.exercise_id = e.id
                WHERE w.id = ?
            """, (workout_id,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    # Exercise stats operations
    def log_exercise_set(self, workout_id: int, exercise_id: int, set_number: int,
                        reps_completed: int, reps_target: int, avg_form_score: float,
                        angles_data: Dict = None, stage_transitions: List = None) -> int:
        """Log stats for a completed set"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO exercise_stats 
                (workout_id, exercise_id, set_number, reps_completed, reps_target,
                 avg_form_score, angles_data, stage_transitions)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                workout_id,
                exercise_id,
                set_number,
                reps_completed,
                reps_target,
                avg_form_score,
                json.dumps(angles_data or {}),
                json.dumps(stage_transitions or [])
            ))
            return cursor.lastrowid
    
    def log_rep_detail(self, stat_id: int, rep_number: int, form_score: float,
                      angles: Dict, warnings: List, duration_ms: int):
        """Log detailed data for a single rep"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO rep_details 
                (stat_id, rep_number, form_score, angles, warnings, duration_ms)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                stat_id,
                rep_number,
                form_score,
                json.dumps(angles),
                json.dumps(warnings),
                duration_ms
            ))
            return cursor.lastrowid
    
    # Analytics and reporting
    def get_user_workout_history(self, user_id: int, limit: int = 10) -> List[Dict]:
        """Get recent workout history for a user"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT w.*, e.name as exercise_name, e.exercise_type,
                       COUNT(DISTINCT es.set_number) as sets_completed,
                       AVG(es.avg_form_score) as avg_form_score
                FROM workouts w
                JOIN exercises e ON w.exercise_id = e.id
                LEFT JOIN exercise_stats es ON w.id = es.workout_id
                WHERE w.user_id = ? AND w.status = 'completed'
                GROUP BY w.id
                ORDER BY w.completed_at DESC
                LIMIT ?
            """, (user_id, limit))
            return [dict(row) for row in cursor.fetchall()]
    
    def get_exercise_stats_summary(self, workout_id: int) -> List[Dict]:
        """Get summary of all sets in a workout"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM exercise_stats
                WHERE workout_id = ?
                ORDER BY set_number
            """, (workout_id,))
            stats = []
            for row in cursor.fetchall():
                stat = dict(row)
                stat['angles_data'] = json.loads(stat.get('angles_data', '{}'))
                stat['stage_transitions'] = json.loads(stat.get('stage_transitions', '[]'))
                stats.append(stat)
            return stats
    
    def get_user_stats(self, user_id: int) -> Dict:
        """Get overall stats for a user"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Total workouts
            cursor.execute("""
                SELECT COUNT(*) as total_workouts,
                       SUM(duration_seconds) as total_duration
                FROM workouts
                WHERE user_id = ? AND status = 'completed'
            """, (user_id,))
            workout_stats = dict(cursor.fetchone())
            
            # Total reps
            cursor.execute("""
                SELECT SUM(reps_completed) as total_reps,
                       AVG(avg_form_score) as avg_form_score
                FROM exercise_stats es
                JOIN workouts w ON es.workout_id = w.id
                WHERE w.user_id = ?
            """, (user_id,))
            rep_stats = dict(cursor.fetchone())
            
            # Exercise distribution
            cursor.execute("""
                SELECT e.name, e.exercise_type, COUNT(*) as count
                FROM workouts w
                JOIN exercises e ON w.exercise_id = e.id
                WHERE w.user_id = ? AND w.status = 'completed'
                GROUP BY e.id
                ORDER BY count DESC
            """, (user_id,))
            exercise_dist = [dict(row) for row in cursor.fetchall()]
            
            return {
                'total_workouts': workout_stats.get('total_workouts', 0),
                'total_duration': workout_stats.get('total_duration', 0),
                'total_reps': rep_stats.get('total_reps', 0),
                'avg_form_score': rep_stats.get('avg_form_score', 0),
                'exercise_distribution': exercise_dist
            }


# Global database instance
_db_instance = None

def get_database(db_path: str = "fitness_tracker.db") -> FitnessDatabase:
    """Get or create global database instance"""
    global _db_instance
    if _db_instance is None:
        _db_instance = FitnessDatabase(db_path)
    return _db_instance
