import cv2
import time
from exercises.base_exercise import BaseExercise
from typing import Dict, List


class PushUp(BaseExercise):
    """Push-up exercise tracker with form analysis"""
    
    def __init__(self):
        super().__init__("Push Up", "push_up")
        self.angle_threshold_up = 150  # Arms extended
        self.angle_threshold_down = 70  # Arms bent
        self.last_counter_update = time.time()
        self.previous_stage = None
    
    def get_required_landmarks(self) -> List[int]:
        """Required landmarks: shoulders, elbows, wrists"""
        return [11, 12, 13, 14, 15, 16]
    
    def track_push_up(self, landmarks, frame) -> tuple:
        """Track push-up exercise - legacy method for compatibility"""
        result = self.track(landmarks, frame)
        return result['reps'], result['angle_left'], result['stage']
    
    def track(self, landmarks, frame) -> Dict:
        """Main tracking method with backend reporting"""
        # Validate landmarks
        is_valid, error_msg = self.validate_landmarks(landmarks)
        if not is_valid:
            self.warnings = [error_msg]
            return self.get_result_dict(angle_left=0, angle_right=0)
        
        # Extract landmark coordinates
        frame_shape = frame.shape
        shoulder_left = [int(landmarks[11].x * frame_shape[1]), int(landmarks[11].y * frame_shape[0])]
        elbow_left = [int(landmarks[13].x * frame_shape[1]), int(landmarks[13].y * frame_shape[0])]
        wrist_left = [int(landmarks[15].x * frame_shape[1]), int(landmarks[15].y * frame_shape[0])]
        
        shoulder_right = [int(landmarks[12].x * frame_shape[1]), int(landmarks[12].y * frame_shape[0])]
        elbow_right = [int(landmarks[14].x * frame_shape[1]), int(landmarks[14].y * frame_shape[0])]
        wrist_right = [int(landmarks[16].x * frame_shape[1]), int(landmarks[16].y * frame_shape[0])]
        
        # Calculate angles (shoulder-elbow-wrist)
        angle_left = self.calculate_angle(shoulder_left, elbow_left, wrist_left)
        angle_right = self.calculate_angle(shoulder_right, elbow_right, wrist_right)
        avg_angle = (angle_left + angle_right) / 2
        
        # Draw visualization
        self.draw_line_with_style(frame, shoulder_left, elbow_left, (0, 0, 255), 2)
        self.draw_line_with_style(frame, elbow_left, wrist_left, (0, 0, 255), 2)
        self.draw_line_with_style(frame, shoulder_right, elbow_right, (102, 0, 0), 2)
        self.draw_line_with_style(frame, elbow_right, wrist_right, (102, 0, 0), 2)
        
        self.draw_circle(frame, shoulder_left, (0, 0, 255), 8)
        self.draw_circle(frame, elbow_left, (0, 0, 255), 8)
        self.draw_circle(frame, wrist_left, (0, 0, 255), 8)
        self.draw_circle(frame, shoulder_right, (102, 0, 0), 8)
        self.draw_circle(frame, elbow_right, (102, 0, 0), 8)
        self.draw_circle(frame, wrist_right, (102, 0, 0), 8)
        
        # Display angles
        self.draw_angle_text(frame, (elbow_left[0] + 10, elbow_left[1] - 10), angle_left, "Left")
        self.draw_angle_text(frame, (elbow_right[0] + 10, elbow_right[1] - 10), angle_right, "Right")
        
        # Analyze form and update stage
        self.warnings = []
        self.previous_stage = self.stage
        current_time = time.time()
        
        if avg_angle > self.angle_threshold_up:
            self.stage = "up"
        elif self.angle_threshold_down < avg_angle < self.angle_threshold_up and self.stage == "up":
            self.stage = "down"
            if self.rep_start_time is None:
                self.start_rep_timer()
        elif avg_angle < self.angle_threshold_down and self.stage == "down":
            # Count rep with debounce
            if current_time - self.last_counter_update > 1:
                self.stage = "up"
                self.counter += 1
                self.last_counter_update = current_time
                self.rep_start_time = None
        
        # Form analysis
        self.form_score = 100.0
        
        # Check depth
        if self.stage == "down" and avg_angle > 90:
            self.warnings.append("Go lower for full range")
            self.form_score -= 15
        
        # Check symmetry
        angle_diff = abs(angle_left - angle_right)
        if angle_diff > 20:
            self.warnings.append("Keep elbows even")
            self.form_score -= 10
        
        # Check body alignment (hips should be in line with shoulders)
        hip_left = [int(landmarks[23].x * frame_shape[1]), int(landmarks[23].y * frame_shape[0])]
        hip_right = [int(landmarks[24].x * frame_shape[1]), int(landmarks[24].y * frame_shape[0])]
        
        shoulder_y = (shoulder_left[1] + shoulder_right[1]) / 2
        hip_y = (hip_left[1] + hip_right[1]) / 2
        
        if abs(shoulder_y - hip_y) > frame_shape[0] * 0.15:
            self.warnings.append("Keep body straight")
            self.form_score -= 10
        
        if not self.warnings:
            self.warnings.append("Excellent form!")
        
        return self.get_result_dict(
            angle_left=round(angle_left, 2),
            angle_right=round(angle_right, 2),
            avg_angle=round(avg_angle, 2)
        )
