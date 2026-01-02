"""
Quick start script for the Fitness Tracking System
Initializes everything and provides instructions
"""

import subprocess
import sys
import os
import time
from pathlib import Path

def print_header(text):
    print("\n" + "=" * 60)
    print(f"  {text}")
    print("=" * 60 + "\n")

def check_backend_running():
    """Check if backend is already running"""
    import socket
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    result = sock.connect_ex(('localhost', 8000))
    sock.close()
    return result == 0

def main():
    print_header("Fitness Tracking System - Quick Start")
    
    # Step 1: Initialize database
    print("Step 1: Initializing database...")
    try:
        backend_init = Path('backend/init_exercises.py')
        if backend_init.exists():
            os.chdir('backend')
            subprocess.run([sys.executable, 'init_exercises.py'], check=True)
            os.chdir('..')
            print("✓ Database initialized with exercises")
        else:
            print("⚠ Backend init script not found, skipping...")
    except Exception as e:
        print(f"⚠ Database initialization: {e}")
    
    # Step 2: Initialize fitness app
    print("\nStep 2: Initializing fitness app...")
    try:
        fitness_init = Path('fitness/init_app.py')
        if fitness_init.exists():
            subprocess.run([sys.executable, 'fitness/init_app.py'], check=True)
            print("✓ Fitness app initialized")
        else:
            print("⚠ Fitness init script not found, skipping...")
    except Exception as e:
        print(f"⚠ Fitness app initialization: {e}")
    
    print_header("System Ready!")
    
    print("To start the system, open TWO terminal windows:\n")
    
    print("Terminal 1 - Backend Server:")
    print("  cd backend")
    print("  uvicorn main:app --reload --port 8000")
    print()
    
    print("Terminal 2 - Fitness Tracker:")
    print("  cd fitness")
    print("  python app.py")
    print()
    
    print("Then open your browser:")
    print("  - Fitness Tracker: http://localhost:5000")
    print("  - API Documentation: http://localhost:8000/docs")
    print()
    
    # Check if backend is running
    if check_backend_running():
        print("✓ Backend server is already running on port 8000")
    else:
        print("⚠ Backend server is not running yet")
        print("  Start it with: cd backend && uvicorn main:app --reload --port 8000")
    
    print("\n" + "=" * 60)
    
    # Ask if user wants to start fitness tracker
    response = input("\nStart fitness tracker now? (yes/no): ")
    if response.lower() in ['yes', 'y']:
        print("\nStarting fitness tracker...")
        os.chdir('fitness')
        subprocess.run([sys.executable, 'app.py'])

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nShutdown requested... exiting")
    except Exception as e:
        print(f"\n\nError: {e}")
        import traceback
        traceback.print_exc()
