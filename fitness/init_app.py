"""
Initialize fitness app with database and default user
Run this before starting the Flask app
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from fitness.db.database import get_database

def init_app():
    """Initialize app with database and default user"""
    print("Initializing Fitness Tracker App...")
    
    # Get database instance
    db = get_database()
    print("✓ Database initialized")
    
    # Check if default user exists
    user = db.get_user_by_email('default@fitness.com')
    
    if not user:
        # Create default user
        user_id = db.create_user('default@fitness.com', 'Default User')
        print(f"✓ Created default user (ID: {user_id})")
    else:
        print(f"✓ Default user exists (ID: {user['id']})")
    
    # Check exercises
    exercises = db.list_exercises()
    print(f"✓ Found {len(exercises)} exercises in database")
    
    if len(exercises) == 0:
        print("\n⚠ No exercises found!")
        print("Run: cd backend && python init_exercises.py")
    else:
        print("\nAvailable exercises:")
        for ex in exercises:
            print(f"  - {ex['name']} ({ex['exercise_type']})")
    
    print("\n✓ Initialization complete!")
    print("\nYou can now start the app:")
    print("  python app.py")

if __name__ == "__main__":
    init_app()
