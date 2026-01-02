from flask import Flask, render_template, Response, request, jsonify, session, redirect, url_for
import cv2
import threading
import time
import sys
import os
import traceback
import logging

# Set up logging
logging.basicConfig(level=logging.DEBUG, 
                   format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
                   handlers=[logging.StreamHandler()])
logger = logging.getLogger(__name__)

# Import attempt with error handling
try:
    from pose_estimation.estimation import PoseEstimator
    from exercises.squat import Squat
    from exercises.hammer_curl import HammerCurl
    from exercises.push_up import PushUp
    from exercises.chair_yoga import ChairYoga
    from exercises.breathing_exercise import BreathingExercise
    from feedback.information import get_exercise_info
    from feedback.layout import layout_indicators
    from utils.draw_text_with_background import draw_text_with_background
    logger.info("Successfully imported pose estimation modules")
except ImportError as e:
    logger.error(f"Failed to import required modules: {e}")
    traceback.print_exc()
    sys.exit(1)

# Import database and backend client
try:
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from fitness.db.database import get_database
    from fitness.api.backend_client import get_backend_client
    
    db = get_database()
    backend_client = get_backend_client("http://localhost:8000")
    logger.info("Successfully initialized database and backend client")
except ImportError as e:
    logger.error(f"Failed to import database/backend: {e}")
    db = None
    backend_client = None

logger.info("Setting up Flask application")
app = Flask(__name__)
app.secret_key = 'fitness_trainer_secret_key'  # Required for sessions

# Global variables
camera = None
output_frame = None
lock = threading.Lock()
exercise_running = False
current_exercise = None
current_exercise_data = None
exercise_counter = 0
exercise_goal = 0
sets_completed = 0
sets_goal = 0
workout_start_time = None
current_workout_id = None
current_user_id = 1  # Default user ID
current_set_data = []  # Store rep data for current set

def initialize_camera():
    global camera
    if camera is None:
        camera = cv2.VideoCapture(0)
    return camera

def release_camera():
    global camera
    if camera is not None:
        camera.release()
        camera = None

def log_rep_to_backend(result, rep_number):
    """Log individual rep data to backend"""
    global current_workout_id, current_set_data
    
    if not backend_client or not current_workout_id:
        return
    
    try:
        rep_data = {
            'rep_number': rep_number,
            'form_score': result.get('form_score', 0),
            'angles': {
                'left': result.get('angle_left', 0),
                'right': result.get('angle_right', 0)
            },
            'warnings': result.get('warnings', []),
            'duration_ms': int(result.get('elapsed_time', 0) * 1000)
        }
        current_set_data.append(rep_data)
        logger.info(f"Logged rep {rep_number} with score {rep_data['form_score']}")
    except Exception as e:
        logger.error(f"Error logging rep: {e}")

def log_set_to_backend(set_number):
    """Log completed set to backend"""
    global current_workout_id, current_set_data, exercise_goal
    
    if not backend_client or not current_workout_id or not current_set_data:
        return
    
    try:
        # Calculate average form score for the set
        avg_score = sum(r['form_score'] for r in current_set_data) / len(current_set_data) if current_set_data else 0
        
        set_data = {
            'set_number': set_number,
            'reps_completed': len(current_set_data),
            'reps_target': exercise_goal,
            'avg_form_score': avg_score,
            'angles_data': {
                'avg_left': sum(r['angles']['left'] for r in current_set_data) / len(current_set_data),
                'avg_right': sum(r['angles']['right'] for r in current_set_data) / len(current_set_data)
            } if current_set_data else {}
        }
        
        backend_client.log_exercise_set(current_workout_id, set_data)
        logger.info(f"Logged set {set_number} with {len(current_set_data)} reps, avg score: {avg_score:.2f}")
    except Exception as e:
        logger.error(f"Error logging set: {e}")

def complete_workout_in_backend():
    """Complete workout in backend"""
    global current_workout_id, workout_start_time
    
    if not backend_client or not current_workout_id:
        return
    
    try:
        duration = int(time.time() - workout_start_time) if workout_start_time else 0
        backend_client.complete_workout(current_workout_id, duration)
        logger.info(f"Completed workout {current_workout_id}, duration: {duration}s")
    except Exception as e:
        logger.error(f"Error completing workout: {e}")

def generate_frames():
    global output_frame, lock, exercise_running, current_exercise, current_exercise_data
    global exercise_counter, exercise_goal, sets_completed, sets_goal
    global current_workout_id, current_set_data
    
    pose_estimator = PoseEstimator()
    previous_counter = 0
    
    while True:
        if camera is None:
            time.sleep(0.1)
            continue
            
        success, frame = camera.read()
        if not success:
            time.sleep(0.1)
            continue
        
        # Always show camera feed, process only if exercise is running
        if exercise_running and current_exercise:
            # Process with pose estimation
            results = pose_estimator.estimate_pose(frame, current_exercise_data['type'])
            
            if results.pose_landmarks:
                # Track exercise based on type
                if current_exercise_data['type'] == "squat":
                    result = current_exercise.track(results.pose_landmarks.landmark, frame)
                    counter = result['reps']
                    angle = result.get('angle_left', 0)
                    stage = result['stage']
                    
                    # Log rep to backend when counter increases
                    if counter > previous_counter and current_workout_id:
                        log_rep_to_backend(result, counter)
                        previous_counter = counter
                    
                    layout_indicators(frame, current_exercise_data['type'], (counter, angle, stage))
                    exercise_counter = counter
                    
                elif current_exercise_data['type'] == "push_up":
                    result = current_exercise.track(results.pose_landmarks.landmark, frame)
                    counter = result['reps']
                    angle = result.get('angle_left', 0)
                    stage = result['stage']
                    
                    # Log rep to backend when counter increases
                    if counter > previous_counter and current_workout_id:
                        log_rep_to_backend(result, counter)
                        previous_counter = counter
                    
                    layout_indicators(frame, current_exercise_data['type'], (counter, angle, stage))
                    exercise_counter = counter
                    
                elif current_exercise_data['type'] == "hammer_curl":
                    (counter_right, angle_right, counter_left, angle_left,
                     warning_message_right, warning_message_left, progress_right, 
                     progress_left, stage_right, stage_left) = current_exercise.track_hammer_curl(
                        results.pose_landmarks.landmark, frame)
                    layout_indicators(frame, current_exercise_data['type'], 
                                     (counter_right, angle_right, counter_left, angle_left,
                                      warning_message_right, warning_message_left, 
                                      progress_right, progress_left, stage_right, stage_left))
                    exercise_counter = max(counter_right, counter_left)
                    
                elif current_exercise_data['type'] == "chair_yoga":
                    (counter_right, angle_right, counter_left, angle_left,
                     warning_message_right, warning_message_left, progress_right, 
                     progress_left, stage_right, stage_left) = current_exercise.track_chair_yoga(
                        results.pose_landmarks.landmark, frame)
                    layout_indicators(frame, current_exercise_data['type'], 
                                     (counter_right, angle_right, counter_left, angle_left,
                                      warning_message_right, warning_message_left, 
                                      progress_right, progress_left, stage_right, stage_left))
                    exercise_counter = max(counter_right, counter_left)
                    
                elif current_exercise_data['type'] == "breathing_exercise":
                    cycle_count, finger_count, phase, warning_message, progress = current_exercise.track_breathing_exercise(frame)
                    layout_indicators(frame, current_exercise_data['type'], 
                                     (cycle_count, finger_count, phase, warning_message, progress))
                    exercise_counter = cycle_count
                
                # Display exercise information
                exercise_info = get_exercise_info(current_exercise_data['type'])
                draw_text_with_background(frame, f"Exercise: {exercise_info.get('name', 'N/A')}", (40, 50),
                                         cv2.FONT_HERSHEY_DUPLEX, 0.7, (255, 255, 255), (118, 29, 14), 1)
                draw_text_with_background(frame, f"Reps Goal: {exercise_goal}", (40, 80),
                                         cv2.FONT_HERSHEY_DUPLEX, 0.7, (255, 255, 255), (118, 29, 14), 1)
                draw_text_with_background(frame, f"Sets Goal: {sets_goal}", (40, 110),
                                         cv2.FONT_HERSHEY_DUPLEX, 0.7, (255, 255, 255), (118, 29, 14), 1)
                draw_text_with_background(frame, f"Current Set: {sets_completed + 1}", (40, 140),
                                         cv2.FONT_HERSHEY_DUPLEX, 0.7, (255, 255, 255), (118, 29, 14), 1)
                
                # Check if rep goal is reached for current set
                if exercise_counter >= exercise_goal:
                    # Log completed set to backend
                    if current_workout_id and current_set_data:
                        log_set_to_backend(sets_completed + 1)
                    
                    sets_completed += 1
                    exercise_counter = 0
                    previous_counter = 0
                    current_set_data = []
                    
                    # Reset exercise counter in the appropriate exercise object
                    if current_exercise_data['type'] == "squat" or current_exercise_data['type'] == "push_up":
                        current_exercise.counter = 0
                    elif current_exercise_data['type'] == "hammer_curl" or current_exercise_data['type'] == "chair_yoga":
                        current_exercise.counter_right = 0
                        current_exercise.counter_left = 0
                    elif current_exercise_data['type'] == "breathing_exercise":
                        current_exercise.cycle_count = 0
                    
                    # Check if all sets are completed
                    if sets_completed >= sets_goal:
                        exercise_running = False
                        # Complete workout in backend
                        if current_workout_id:
                            complete_workout_in_backend()
                        draw_text_with_background(frame, "WORKOUT COMPLETE!", (frame.shape[1]//2 - 150, frame.shape[0]//2),
                                                cv2.FONT_HERSHEY_DUPLEX, 1.2, (255, 255, 255), (0, 200, 0), 2)
                    else:
                        draw_text_with_background(frame, f"SET {sets_completed} COMPLETE! Rest for 30 sec", 
                                                (frame.shape[1]//2 - 200, frame.shape[0]//2),
                                                cv2.FONT_HERSHEY_DUPLEX, 1.0, (255, 255, 255), (0, 0, 200), 2)
                        # We could add rest timer functionality here
        else:
            # Display welcome message if no exercise is running
            h, w = frame.shape[:2]
            text = "Select an exercise to begin"
            font = cv2.FONT_HERSHEY_DUPLEX
            font_scale = 0.8
            thickness = 2
            
            # Get text size for centering
            (text_width, text_height), _ = cv2.getTextSize(text, font, font_scale, thickness)
            x = (w - text_width) // 2
            y = (h + text_height) // 2
            
            # Draw text with background
            cv2.rectangle(frame, (x - 10, y - text_height - 10), 
                         (x + text_width + 10, y + 10), (0, 0, 0), -1)
            cv2.putText(frame, text, (x, y), font, font_scale, (255, 255, 255), thickness)
        
        # Encode the frame in JPEG format
        ret, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
        if not ret:
            continue
            
        frame_bytes = buffer.tobytes()
        
        # Yield the frame in byte format for streaming
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
        
        # Small delay to control frame rate
        time.sleep(0.033)  # ~30 FPS

@app.route('/')
def index():
    """Home page with exercise selection"""
    logger.info("Rendering index page")
    try:
        return render_template('index.html')
    except Exception as e:
        logger.error(f"Error rendering index: {e}")
        return f"Error rendering template: {str(e)}", 500

@app.route('/dashboard')
def dashboard():
    """Dashboard page with workout statistics"""
    logger.info("Rendering dashboard page")
    try:
        # Get data from backend
        if backend_client and db:
            user_stats = db.get_user_stats(current_user_id)
            recent_workouts = db.get_user_workout_history(current_user_id, limit=5)
            
            # Format workouts for display
            formatted_workouts = []
            for workout in recent_workouts:
                formatted_workouts.append({
                    'date': workout.get('started_at', 'N/A'),
                    'exercise': workout.get('exercise_name', 'N/A'),
                    'sets': workout.get('sets_completed', 0),
                    'reps': 'N/A',
                    'duration': f"{workout.get('duration_seconds', 0) // 60}:{workout.get('duration_seconds', 0) % 60:02d}"
                })
            
            return render_template('dashboard.html',
                                  recent_workouts=formatted_workouts,
                                  weekly_workouts=user_stats.get('total_workouts', 0),
                                  total_workouts=user_stats.get('total_workouts', 0),
                                  total_exercises=user_stats.get('total_reps', 0),
                                  streak_days=0)
        else:
            return render_template('dashboard.html',
                                  recent_workouts=[],
                                  weekly_workouts=0,
                                  total_workouts=0,
                                  total_exercises=0,
                                  streak_days=0)
    except Exception as e:
        logger.error(f"Error in dashboard: {e}")
        traceback.print_exc()
        return f"Error loading dashboard: {str(e)}", 500

@app.route('/video_feed')
def video_feed():
    """Video streaming route"""
    return Response(generate_frames(),
                   mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/start_exercise', methods=['POST'])
def start_exercise():
    """Start a new exercise based on user selection"""
    global exercise_running, current_exercise, current_exercise_data
    global exercise_counter, exercise_goal, sets_completed, sets_goal
    global workout_start_time, current_workout_id, current_user_id, current_set_data
    
    data = request.json
    exercise_type = data.get('exercise_type')
    sets_goal = int(data.get('sets', 3))
    exercise_goal = int(data.get('reps', 10))
    
    # Initialize camera if not already done
    initialize_camera()
    
    # Reset counters
    exercise_counter = 0
    sets_completed = 0
    workout_start_time = time.time()
    current_set_data = []
    
    # Start workout in backend
    if backend_client:
        try:
            workout = backend_client.start_workout(current_user_id, exercise_type)
            if workout:
                current_workout_id = workout.get('workout_id')
                logger.info(f"Started workout {current_workout_id} for exercise {exercise_type}")
        except Exception as e:
            logger.error(f"Error starting workout in backend: {e}")
            current_workout_id = None
    
    # Initialize the appropriate exercise class
    if exercise_type == "squat":
        current_exercise = Squat()
    elif exercise_type == "push_up":
        current_exercise = PushUp()
    elif exercise_type == "hammer_curl":
        current_exercise = HammerCurl()
    elif exercise_type == "chair_yoga":
        current_exercise = ChairYoga()
    elif exercise_type == "breathing_exercise":
        current_exercise = BreathingExercise()
    else:
        return jsonify({'success': False, 'error': 'Invalid exercise type'})
    
    # Store exercise data
    current_exercise_data = {
        'type': exercise_type,
        'sets': sets_goal,
        'reps': exercise_goal
    }
    
    # Start the exercise
    exercise_running = True
    
    return jsonify({'success': True, 'workout_id': current_workout_id})

@app.route('/stop_exercise', methods=['POST'])
def stop_exercise():
    """Stop the current exercise and log the workout"""
    global exercise_running, current_exercise_data, workout_start_time
    global exercise_counter, exercise_goal, sets_completed, sets_goal, current_workout_id
    
    if exercise_running and current_exercise_data:
        # Log partial set if any reps were done
        if exercise_counter > 0 and current_workout_id:
            log_set_to_backend(sets_completed + 1)
        
        # Complete workout in backend
        if current_workout_id:
            complete_workout_in_backend()
    
    exercise_running = False
    current_workout_id = None
    return jsonify({'success': True})

@app.route('/get_status', methods=['GET'])
def get_status():
    """Return current exercise status"""
    global exercise_counter, sets_completed, exercise_goal, sets_goal, exercise_running
    
    return jsonify({
        'exercise_running': exercise_running,
        'current_reps': exercise_counter,
        'current_set': sets_completed + 1 if exercise_running else 0,
        'total_sets': sets_goal,
        'rep_goal': exercise_goal
    })

@app.route('/profile')
def profile():
    """User profile page - placeholder for future development"""
    return "Profile page - Coming soon!"

if __name__ == '__main__':
    try:
        logger.info("Starting the Flask application on http://127.0.0.1:5000")
        print("Starting Fitness Trainer app, please wait...")
        print("Open http://127.0.0.1:5000 in your web browser when the server starts")
        app.run(debug=True)
    except Exception as e:
        logger.error(f"Failed to start application: {e}")
        traceback.print_exc()
