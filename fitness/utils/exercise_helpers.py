"""
Helper functions for exercise tracking and data reporting
Shared utilities used across different exercise types
"""

import cv2
import numpy as np
from typing import Dict, List, Tuple, Optional


def calculate_form_score(angles: Dict[str, float], thresholds: Dict[str, Tuple[float, float]]) -> float:
    """
    Calculate form score based on angles and thresholds
    
    Args:
        angles: Dictionary of angle measurements
        thresholds: Dictionary of (min, max) thresholds for each angle
    
    Returns:
        Form score from 0-100
    """
    if not angles or not thresholds:
        return 0.0
    
    score = 100.0
    for angle_name, angle_value in angles.items():
        if angle_name in thresholds:
            min_thresh, max_thresh = thresholds[angle_name]
            if angle_value < min_thresh or angle_value > max_thresh:
                # Deduct points based on how far from threshold
                deviation = min(abs(angle_value - min_thresh), abs(angle_value - max_thresh))
                score -= min(deviation / 2, 20)  # Max 20 points deduction per angle
    
    return max(0.0, min(100.0, score))


def extract_landmark_coords(landmarks, indices: List[int], frame_shape: Tuple[int, int]) -> List[List[int]]:
    """
    Extract pixel coordinates for specified landmark indices
    
    Args:
        landmarks: MediaPipe landmarks
        indices: List of landmark indices to extract
        frame_shape: (width, height) of the frame
    
    Returns:
        List of [x, y] coordinates
    """
    coords = []
    for idx in indices:
        if idx < len(landmarks):
            landmark = landmarks[idx]
            x = int(landmark.x * frame_shape[1])
            y = int(landmark.y * frame_shape[0])
            coords.append([x, y])
    return coords


def draw_skeleton(frame, landmarks, connections: List[Tuple[int, int]], 
                  color: Tuple[int, int, int] = (0, 255, 0), thickness: int = 2):
    """
    Draw skeleton connections on frame
    
    Args:
        frame: Video frame
        landmarks: MediaPipe landmarks
        connections: List of (start_idx, end_idx) tuples
        color: BGR color tuple
        thickness: Line thickness
    """
    frame_shape = (frame.shape[1], frame.shape[0])
    
    for start_idx, end_idx in connections:
        if start_idx < len(landmarks) and end_idx < len(landmarks):
            start = landmarks[start_idx]
            end = landmarks[end_idx]
            
            start_point = (int(start.x * frame_shape[0]), int(start.y * frame_shape[1]))
            end_point = (int(end.x * frame_shape[0]), int(end.y * frame_shape[1]))
            
            cv2.line(frame, start_point, end_point, color, thickness, cv2.LINE_AA)


def format_exercise_result(exercise_name: str, counter: int, angle: float, 
                           stage: str, form_score: float, warnings: List[str]) -> Dict:
    """
    Format exercise tracking result for backend reporting
    
    Args:
        exercise_name: Name of the exercise
        counter: Rep counter
        angle: Current angle measurement
        stage: Current exercise stage
        form_score: Form quality score (0-100)
        warnings: List of form warnings
    
    Returns:
        Formatted result dictionary
    """
    return {
        'exercise_name': exercise_name,
        'reps': counter,
        'current_angle': round(angle, 2),
        'stage': stage,
        'form_score': round(form_score, 2),
        'warnings': warnings,
        'timestamp': cv2.getTickCount() / cv2.getTickFrequency()
    }


def validate_pose_landmarks(landmarks, required_indices: List[int], 
                           min_visibility: float = 0.5) -> Tuple[bool, str]:
    """
    Validate that required landmarks are visible
    
    Args:
        landmarks: MediaPipe landmarks
        required_indices: List of required landmark indices
        min_visibility: Minimum visibility threshold
    
    Returns:
        (is_valid, error_message) tuple
    """
    if not landmarks or len(landmarks) < max(required_indices):
        return False, "Incomplete pose detection"
    
    for idx in required_indices:
        if landmarks[idx].visibility < min_visibility:
            return False, f"Landmark {idx} not clearly visible"
    
    return True, ""


def smooth_angle(current_angle: float, previous_angles: List[float], 
                window_size: int = 5) -> float:
    """
    Apply moving average smoothing to angle measurements
    
    Args:
        current_angle: Current angle measurement
        previous_angles: List of previous angle measurements
        window_size: Size of smoothing window
    
    Returns:
        Smoothed angle value
    """
    previous_angles.append(current_angle)
    if len(previous_angles) > window_size:
        previous_angles.pop(0)
    
    return sum(previous_angles) / len(previous_angles)


def detect_rep_completion(stage: str, previous_stage: str, 
                         completion_stages: List[str]) -> bool:
    """
    Detect if a rep has been completed based on stage transitions
    
    Args:
        stage: Current stage
        previous_stage: Previous stage
        completion_stages: List of stages that indicate rep completion
    
    Returns:
        True if rep completed
    """
    return stage in completion_stages and previous_stage != stage


def generate_form_warnings(angles: Dict[str, float], 
                          thresholds: Dict[str, Dict[str, float]]) -> List[str]:
    """
    Generate form warnings based on angle measurements
    
    Args:
        angles: Dictionary of current angle measurements
        thresholds: Dictionary of threshold configurations
    
    Returns:
        List of warning messages
    """
    warnings = []
    
    for angle_name, angle_value in angles.items():
        if angle_name in thresholds:
            config = thresholds[angle_name]
            
            if 'min' in config and angle_value < config['min']:
                warnings.append(f"{angle_name}: Too low ({angle_value:.1f}°)")
            elif 'max' in config and angle_value > config['max']:
                warnings.append(f"{angle_name}: Too high ({angle_value:.1f}°)")
            elif 'ideal' in config:
                deviation = abs(angle_value - config['ideal'])
                if deviation > config.get('tolerance', 10):
                    warnings.append(f"{angle_name}: Adjust form")
    
    return warnings
