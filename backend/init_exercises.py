"""
Initialize database with default exercises
Run this script to populate the exercise catalog
"""

import sys
import os

# Add fitness directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'fitness'))

from db.database import get_database


def init_default_exercises():
    """Initialize database with default exercise catalog"""
    db = get_database()
    
    exercises = [
        {
            'name': 'Squat',
            'exercise_type': 'squat',
            'description': 'A fundamental lower body exercise targeting quads, hamstrings, and glutes',
            'target_muscles': ['Quadriceps', 'Hamstrings', 'Glutes', 'Core'],
            'difficulty': 'beginner',
            'default_reps': 15,
            'default_sets': 3,
            'instructions': [
                'Stand with feet shoulder-width apart',
                'Lower your body by bending knees and hips',
                'Keep your chest up and back straight',
                'Lower until thighs are parallel to ground',
                'Push through heels to return to starting position'
            ]
        },
        {
            'name': 'Push Up',
            'exercise_type': 'push_up',
            'description': 'Upper body exercise targeting chest, shoulders, and triceps',
            'target_muscles': ['Chest', 'Triceps', 'Shoulders', 'Core'],
            'difficulty': 'beginner',
            'default_reps': 10,
            'default_sets': 3,
            'instructions': [
                'Start in plank position with hands shoulder-width apart',
                'Lower body until chest nearly touches ground',
                'Keep body in straight line from head to heels',
                'Push back up to starting position'
            ]
        },
        {
            'name': 'Hammer Curl',
            'exercise_type': 'hammer_curl',
            'description': 'Bicep exercise using neutral grip to target biceps and forearms',
            'target_muscles': ['Biceps', 'Brachialis', 'Forearms'],
            'difficulty': 'beginner',
            'default_reps': 12,
            'default_sets': 3,
            'instructions': [
                'Hold dumbbells with neutral grip (palms facing each other)',
                'Keep elbows close to your sides',
                'Curl weights up by flexing biceps',
                'Lower with control to starting position'
            ]
        },
        {
            'name': 'Chair Yoga',
            'exercise_type': 'chair_yoga',
            'description': 'Gentle yoga poses performed while seated, suitable for all mobility levels',
            'target_muscles': ['Shoulders', 'Arms', 'Core', 'Back'],
            'difficulty': 'beginner',
            'default_reps': 8,
            'default_sets': 2,
            'instructions': [
                'Sit tall in chair with feet flat on floor',
                'Perform gentle stretches and poses',
                'Focus on breathing and alignment',
                'Move slowly and mindfully'
            ]
        },
        {
            'name': 'Breathing Exercise',
            'exercise_type': 'breathing_exercise',
            'description': 'Mindful breathing techniques for relaxation and stress relief',
            'target_muscles': ['Diaphragm', 'Core'],
            'difficulty': 'beginner',
            'default_reps': 10,
            'default_sets': 1,
            'instructions': [
                'Sit or lie in comfortable position',
                'Place one hand on chest, one on belly',
                'Breathe in slowly through nose',
                'Exhale slowly through mouth'
            ]
        }
    ]
    
    print("Initializing exercise database...")
    
    for exercise_data in exercises:
        try:
            # Check if exercise already exists
            existing = db.get_exercise_by_type(exercise_data['exercise_type'])
            if existing:
                print(f"✓ Exercise '{exercise_data['name']}' already exists")
                continue
            
            exercise_id = db.create_exercise(**exercise_data)
            print(f"✓ Created exercise '{exercise_data['name']}' (ID: {exercise_id})")
        except Exception as e:
            print(f"✗ Error creating exercise '{exercise_data['name']}': {e}")
    
    print("\nExercise initialization complete!")
    
    # List all exercises
    all_exercises = db.list_exercises()
    print(f"\nTotal exercises in database: {len(all_exercises)}")
    for ex in all_exercises:
        print(f"  - {ex['name']} ({ex['exercise_type']})")


if __name__ == "__main__":
    init_default_exercises()
