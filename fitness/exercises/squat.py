import cv2
from exercises.base_exercise import BaseExercise
from typing import Dict, List


class Squat(BaseExercise):
    """Squat exercise tracker with form analysis"""
    
    def __init__(self):
        super().__init__("Squat", "squat")
        self.angle_threshold_up = 170  # Standing position
        self.angle_threshold_down = 90  # Squat depth
        self.previous_stage = None
    
    def get_required_landmarks(self) -> List[int]:
        """Required landmarks: shoulders, hips, knees"""
        return [11, 12, 23, 24, 25, 26]
    
    def track_squat(self, landmarks, frame) -> tuple:
        """Track squat exercise - legacy method for compatibility"""
        result = self.track(landmarks, frame)
        return result['reps'], result['angle_left'], result['stage']
    
    def track(self, landmarks, frame) -> Dict:
        """Optimized tracking method for fast body movement coordination"""
        # Quick landmark validation
        if not landmarks or len(landmarks) < 27:
            self.warnings = ["Position yourself in camera view"]
            return self.get_result_dict(angle_left=0, angle_right=0)
        
        # Extract only essential coordinates for speed
        frame_shape = frame.shape
        hip_left = [int(landmarks[23].x * frame_shape[1]), int(landmarks[23].y * frame_shape[0])]
        knee_left = [int(landmarks[25].x * frame_shape[1]), int(landmarks[25].y * frame_shape[0])]
        hip_right = [int(landmarks[24].x * frame_shape[1]), int(landmarks[24].y * frame_shape[0])]
        knee_right = [int(landmarks[26].x * frame_shape[1]), int(landmarks[26].y * frame_shape[0])]
        
        # Fast depth calculation using hip-knee distance
        hip_y = (hip_left[1] + hip_right[1]) / 2
        knee_y = (knee_left[1] + knee_right[1]) / 2
        depth_ratio = (hip_y - knee_y) / frame_shape[0]  # Normalize by frame height
        
        # Minimal visualization for speed - only essential lines
        cv2.line(frame, tuple(hip_left), tuple(knee_left), (0, 255, 0), 2)
        cv2.line(frame, tuple(hip_right), tuple(knee_right), (0, 255, 0), 2)
        cv2.circle(frame, tuple(hip_left), 5, (0, 255, 0), -1)
        cv2.circle(frame, tuple(hip_right), 5, (0, 255, 0), -1)
        
        # Fast stage detection with hysteresis for smooth coordination
        self.previous_stage = self.stage
        
        if depth_ratio > 0.08:  # Standing
            self.stage = "up"
        elif depth_ratio < -0.02:  # Deep squat
            self.stage = "down"
            if self.previous_stage == "up":
                self.counter += 1
        
        # Simplified form scoring for speed
        if depth_ratio < -0.03:
            self.form_score = 95.0
            self.warnings = ["Perfect depth! 🎯"]
        elif depth_ratio < 0.0:
            self.form_score = 85.0
            self.warnings = ["Good depth!"]
        elif self.stage == "down":
            self.form_score = 70.0
            self.warnings = ["Go deeper"]
        else:
            self.form_score = 80.0
            self.warnings = ["Ready position"]
        
        # Quick symmetry check
        hip_diff = abs(hip_left[1] - hip_right[1])
        if hip_diff > 20:
            self.form_score -= 10
            self.warnings.append("Keep balanced")
        
        return self.get_result_dict(
            angle_left=round(depth_ratio * 100, 1),  # Use depth ratio as angle proxy
            angle_right=round(depth_ratio * 100, 1),
            avg_angle=round(depth_ratio * 100, 1)
        )
