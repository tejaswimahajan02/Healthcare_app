"""
Base exercise class with common functionality
All exercise detectors should inherit from this class
"""

import cv2
import time
from abc import ABC, abstractmethod
from typing import Dict, List, Tuple, Optional
from pose_estimation.angle_calculation import calculate_angle


class BaseExercise(ABC):
    """Abstract base class for all exercise trackers"""
    
    def __init__(self, exercise_name: str, exercise_type: str):
        self.exercise_name = exercise_name
        self.exercise_type = exercise_type
        self.counter = 0
        self.stage = None
        self.form_score = 100.0
        self.warnings = []
        self.start_time = time.time()
        self.rep_start_time = None
        self.angles_history = {}
        
    @abstractmethod
    def track(self, landmarks, frame) -> Dict:
        """
        Main tracking method - must be implemented by subclasses
        
        Args:
            landmarks: MediaPipe pose landmarks
            frame: Video frame
        
        Returns:
            Dictionary with tracking results
        """
        pass
    
    @abstractmethod
    def get_required_landmarks(self) -> List[int]:
        """Return list of required landmark indices"""
        pass
    
    def calculate_angle(self, point_a, point_b, point_c) -> float:
        """Calculate angle between three points"""
        return calculate_angle(point_a, point_b, point_c)
    
    def extract_landmark_coords(self, landmarks, indices: List[int], frame_shape) -> List[List[int]]:
        """Extract pixel coordinates for specified landmarks"""
        coords = []
        for idx in indices:
            if idx < len(landmarks):
                landmark = landmarks[idx]
                x = int(landmark.x * frame_shape[1])
                y = int(landmark.y * frame_shape[0])
                coords.append([x, y])
        return coords
    
    def draw_line_with_style(self, frame, start_point, end_point, color, thickness):
        """Draw a styled line on the frame"""
        cv2.line(frame, tuple(start_point), tuple(end_point), color, thickness, lineType=cv2.LINE_AA)
    
    def draw_circle(self, frame, center, color, radius):
        """Draw a filled circle on the frame"""
        cv2.circle(frame, tuple(center), radius, color, -1)
    
    def draw_angle_text(self, frame, position, angle, label="Angle"):
        """Draw angle measurement text"""
        text = f'{label}: {int(angle)}°'
        cv2.putText(frame, text, tuple(position), cv2.FONT_HERSHEY_SIMPLEX, 
                   0.5, (255, 255, 255), 2)
    
    def validate_landmarks(self, landmarks, min_visibility: float = 0.5) -> Tuple[bool, str]:
        """Validate that required landmarks are visible"""
        required = self.get_required_landmarks()
        
        if not landmarks or len(landmarks) < max(required):
            return False, "Incomplete pose detection"
        
        for idx in required:
            if landmarks[idx].visibility < min_visibility:
                return False, f"Body part not clearly visible"
        
        return True, ""
    
    def reset_counter(self):
        """Reset the rep counter"""
        self.counter = 0
        self.stage = None
    
    def get_elapsed_time(self) -> float:
        """Get elapsed time since exercise started"""
        return time.time() - self.start_time
    
    def get_rep_duration(self) -> Optional[float]:
        """Get duration of current rep"""
        if self.rep_start_time:
            return time.time() - self.rep_start_time
        return None
    
    def start_rep_timer(self):
        """Start timing a new rep"""
        self.rep_start_time = time.time()
    
    def get_result_dict(self, **kwargs) -> Dict:
        """
        Format tracking results as dictionary for backend reporting
        
        Returns:
            Dictionary with exercise results
        """
        result = {
            'exercise_name': self.exercise_name,
            'exercise_type': self.exercise_type,
            'reps': self.counter,
            'stage': self.stage,
            'form_score': round(self.form_score, 2),
            'warnings': self.warnings,
            'elapsed_time': round(self.get_elapsed_time(), 2)
        }
        result.update(kwargs)
        return result
