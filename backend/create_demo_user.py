import sqlite3
import bcrypt

# Database path
DATABASE_PATH = "swap_health.db"

# Demo user credentials
DEMO_EMAIL = "demo@swaphealth.com"
DEMO_PASSWORD = "demo123"
DEMO_FIRST_NAME = "Demo"
DEMO_LAST_NAME = "User"

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def create_demo_user():
    """Create demo user in database"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    # Check if demo user already exists
    cursor.execute("SELECT id FROM users WHERE email = ?", (DEMO_EMAIL,))
    existing_user = cursor.fetchone()
    
    if existing_user:
        print(f"✅ Demo user already exists: {DEMO_EMAIL}")
        conn.close()
        return
    
    # Hash password
    password_hash = hash_password(DEMO_PASSWORD)
    
    # Insert demo user
    cursor.execute("""
        INSERT INTO users (email, password_hash, first_name, last_name, health_focus, is_active)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (DEMO_EMAIL, password_hash, DEMO_FIRST_NAME, DEMO_LAST_NAME, "general_wellness", True))
    
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    print(f"✅ Demo user created successfully!")
    print(f"   Email: {DEMO_EMAIL}")
    print(f"   Password: {DEMO_PASSWORD}")
    print(f"   User ID: {user_id}")

if __name__ == "__main__":
    create_demo_user()
