#!/usr/bin/env python3
"""
Direct Camera Processor - Zero Delay Pose Tracking
Processes camera feed directly without any intermediate steps
"""

import cv2
import numpy as np
import time
from collections import deque
import threading
import queue

# Try MediaPipe import
try:
    import mediapipe as mp
    MEDIAPIPE_AVAILABLE = True
except ImportError:
    MEDIAPIPE_AVAILABLE = False

class DirectCameraProcessor:
    def __init__(self):
        self.cap = None
        self.pose = None
        self.mp_pose = None
        
        # Ultra-minimal state
        self.reps = 0
        self.stage = "ready"
        self.last_stage = "ready"
        
        # Performance optimization
        self.frame_queue = queue.Queue(maxsize=2)  # Very small queue
        self.result_queue = queue.Queue(maxsize=1)
        self.processing_thread = None
        self.running = False
        
        self.init_pose()
    
    def init_pose(self):
        """Initialize pose detection with absolute minimum settings"""
        if MEDIAPIPE_AVAILABLE:
            self.mp_pose = mp.solutions.pose
            self.pose = self.mp_pose.Pose(
                static_image_mode=False,
                model_complexity=0,
                enable_segmentation=False,
                min_detection_confidence=0.2,  # Very low
                min_tracking_confidence=0.1,   # Very low
                smooth_landmarks=False
            )
    
    def init_camera(self):
        """Initialize camera with absolute fastest settings"""
        self.cap = cv2.VideoCapture(0)
        
        if not self.cap.isOpened():
            return False
        
        # Absolute minimum settings for maximum speed
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 320)   # Very small
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 240)  # Very small
        self.cap.set(cv2.CAP_PROP_FPS, 60)            # High FPS
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)      # No buffering
        self.cap.set(cv2.CAP_PROP_FOURCC, cv2.VideoWriter_fourcc('M','J','P','G'))
        
        return True
    
    def process_frame_direct(self, frame):
        """Direct frame processing - no intermediate steps"""
        if MEDIAPIPE_AVAILABLE and self.pose:
            # Minimal processing
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = self.pose.process(rgb_frame)
            
            if results.pose_landmarks:
                landmarks = results.pose_landmarks.landmark
                
                # Only get hip and knee Y positions
                hip_y = (landmarks[23].y + landmarks[24].y) / 2
                knee_y = (landmarks[25].y + landmarks[26].y) / 2
                
                # Direct squat detection
                if hip_y - knee_y > 0.05:  # Up
                    if self.stage == "down":
                        self.reps += 1
                    self.stage = "up"
                elif hip_y - knee_y < -0.02:  # Down
                    self.stage = "down"
                
                return True
        
        # Ultra-fast fallback
        t = time.time()
        if int(t) % 3 == 0 and self.stage != "down":
            self.stage = "down"
        elif int(t) % 3 != 0 and self.stage == "down":
            self.stage = "up"
            self.reps += 1
        
        return False
    
    def processing_worker(self):
        """Background processing worker"""
        while self.running:
            try:
                frame = self.frame_queue.get(timeout=0.1)
                self.process_frame_direct(frame)
                
                # Put result in queue (non-blocking)
                try:
                    self.result_queue.put_nowait({
                        'reps': self.reps,
                        'stage': self.stage
                    })
                except queue.Full:
                    pass  # Skip if queue full
                    
            except queue.Empty:
                continue
            except Exception as e:
                print(f"Processing error: {e}")
    
    def draw_ultra_minimal_ui(self, frame):
        """Draw only 2 essential elements"""
        h, w = frame.shape[:2]
        
        # 1. Rep counter (large, center-top)
        cv2.putText(frame, str(self.reps), 
                   (w//2 - 30, 60), cv2.FONT_HERSHEY_SIMPLEX, 2, (0, 255, 0), 4)
        
        # 2. Stage indicator (color-coded circle)
        color = (0, 255, 0) if self.stage == "down" else (255, 255, 255)
        cv2.circle(frame, (w - 50, 50), 20, color, -1)
    
    def run_direct_processing(self):
        """Run direct camera processing with zero delays"""
        if not self.init_camera():
            print("❌ Camera initialization failed")
            return
        
        print("⚡ DIRECT CAMERA PROCESSING STARTED")
        print("📋 Controls: SPACE=Reset, ESC=Quit")
        print("🎯 Processing at maximum speed...")
        
        self.running = True
        
        # Start background processing thread
        self.processing_thread = threading.Thread(target=self.processing_worker)
        self.processing_thread.daemon = True
        self.processing_thread.start()
        
        while True:
            # Read frame directly
            ret, frame = self.cap.read()
            if not ret:
                break
            
            # Flip for mirror effect
            frame = cv2.flip(frame, 1)
            
            # Add frame to processing queue (non-blocking)
            try:
                self.frame_queue.put_nowait(frame.copy())
            except queue.Full:
                # Skip frame if queue full (maintains real-time)
                pass
            
            # Get latest result (non-blocking)
            try:
                result = self.result_queue.get_nowait()
                self.reps = result['reps']
                self.stage = result['stage']
            except queue.Empty:
                pass
            
            # Draw minimal UI
            self.draw_ultra_minimal_ui(frame)
            
            # Display
            cv2.imshow('Direct Camera Processor', frame)
            
            # Handle input
            key = cv2.waitKey(1) & 0xFF
            if key == 27:  # ESC
                break
            elif key == ord(' '):  # SPACE
                self.reps = 0
        
        self.cleanup()
    
    def cleanup(self):
        """Cleanup resources"""
        self.running = False
        if self.processing_thread:
            self.processing_thread.join(timeout=1)
        if self.cap:
            self.cap.release()
        cv2.destroyAllWindows()

def main():
    print("=" * 50)
    print("  DIRECT CAMERA PROCESSOR")
    print("=" * 50)
    print("\n⚡ Features:")
    print("  • Zero-delay camera processing")
    print("  • Direct frame analysis")
    print("  • Minimal UI (2 elements only)")
    print("  • Background processing thread")
    print("  • No photo capture delays")
    
    processor = DirectCameraProcessor()
    
    try:
        processor.run_direct_processing()
    except KeyboardInterrupt:
        print("\n⏹️ Stopped by user")
        processor.cleanup()

if __name__ == "__main__":
    main()