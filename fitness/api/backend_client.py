"""
Backend API client for reporting exercise data
Connects exercise tracking to the backend database
"""

import requests
import json
from typing import Dict, Optional, List
import logging

logger = logging.getLogger(__name__)


class BackendClient:
    """Client for communicating with the backend API"""
    
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url.rstrip('/')
        self.session = requests.Session()
        self.auth_token = None
    
    def set_auth_token(self, token: str):
        """Set authentication token for API requests"""
        self.auth_token = token
        self.session.headers.update({'Authorization': f'Bearer {token}'})
    
    def create_user(self, email: str, name: str) -> Optional[Dict]:
        """Create a new user"""
        try:
            response = self.session.post(
                f"{self.base_url}/api/users",
                json={'email': email, 'name': name}
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error creating user: {e}")
            return None
    
    def list_exercises(self) -> List[Dict]:
        """Get list of available exercises"""
        try:
            response = self.session.get(f"{self.base_url}/api/exercises")
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error listing exercises: {e}")
            return []
    
    def start_workout(self, user_id: int, exercise_type: str) -> Optional[Dict]:
        """Start a new workout session"""
        try:
            response = self.session.post(
                f"{self.base_url}/api/workouts/start",
                json={'user_id': user_id, 'exercise_type': exercise_type}
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error starting workout: {e}")
            return None
    
    def log_exercise_set(self, workout_id: int, set_data: Dict) -> Optional[Dict]:
        """Log completed exercise set"""
        try:
            response = self.session.post(
                f"{self.base_url}/api/workouts/{workout_id}/sets",
                json=set_data
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error logging set: {e}")
            return None
    
    def log_rep(self, workout_id: int, rep_data: Dict) -> Optional[Dict]:
        """Log individual rep data"""
        try:
            response = self.session.post(
                f"{self.base_url}/api/workouts/{workout_id}/reps",
                json=rep_data
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error logging rep: {e}")
            return None
    
    def complete_workout(self, workout_id: int, duration_seconds: int) -> Optional[Dict]:
        """Mark workout as completed"""
        try:
            response = self.session.post(
                f"{self.base_url}/api/workouts/{workout_id}/complete",
                json={'duration_seconds': duration_seconds}
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error completing workout: {e}")
            return None
    
    def get_user_stats(self, user_id: int) -> Optional[Dict]:
        """Get user workout statistics"""
        try:
            response = self.session.get(f"{self.base_url}/api/users/{user_id}/stats")
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error getting user stats: {e}")
            return None
    
    def get_workout_history(self, user_id: int, limit: int = 10) -> List[Dict]:
        """Get user workout history"""
        try:
            response = self.session.get(
                f"{self.base_url}/api/users/{user_id}/workouts",
                params={'limit': limit}
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error getting workout history: {e}")
            return []


# Global backend client instance
_backend_client = None

def get_backend_client(base_url: str = "http://localhost:8000") -> BackendClient:
    """Get or create global backend client instance"""
    global _backend_client
    if _backend_client is None:
        _backend_client = BackendClient(base_url)
    return _backend_client
