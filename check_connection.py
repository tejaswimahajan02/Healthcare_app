"""
Check if backend is accessible from network
"""

import socket
import requests
import subprocess

def get_local_ip():
    """Get the local IP address"""
    try:
        # Create a socket to get local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception as e:
        return None

def check_port(port=8000):
    """Check if port is open"""
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    result = sock.connect_ex(('localhost', port))
    sock.close()
    return result == 0

def check_backend_health():
    """Check if backend is responding"""
    try:
        response = requests.get('http://localhost:8000/health', timeout=2)
        return response.status_code == 200
    except:
        return False

def main():
    print("=" * 60)
    print("  BACKEND CONNECTION DIAGNOSTIC")
    print("=" * 60)
    print()
    
    # Check local IP
    local_ip = get_local_ip()
    if local_ip:
        print(f"✓ Your computer's IP: {local_ip}")
        print(f"  React Native should use: http://{local_ip}:8000")
    else:
        print("✗ Could not determine local IP")
    
    print()
    
    # Check if port 8000 is open
    if check_port(8000):
        print("✓ Port 8000 is open")
    else:
        print("✗ Port 8000 is NOT open")
        print("  Start backend with: cd backend && uvicorn main:app --host 0.0.0.0 --port 8000")
        return
    
    print()
    
    # Check backend health
    if check_backend_health():
        print("✓ Backend is responding")
    else:
        print("✗ Backend is NOT responding")
        print("  Check if backend is running")
        return
    
    print()
    print("=" * 60)
    print("  CONFIGURATION")
    print("=" * 60)
    print()
    print("1. Update React Native config:")
    print(f"   File: config/environment.ts")
    print(f"   Set: PHYSICAL_DEVICE_IP = '{local_ip}'")
    print()
    print("2. Start backend with network access:")
    print("   cd backend")
    print("   uvicorn main:app --host 0.0.0.0 --port 8000 --reload")
    print()
    print("3. Allow firewall access:")
    print("   Windows: Allow Python through Windows Firewall")
    print("   Mac: System Preferences > Security > Firewall")
    print()
    print("4. Ensure phone and computer are on SAME WiFi")
    print()
    print("5. Test from phone browser:")
    print(f"   Open: http://{local_ip}:8000/health")
    print("   Should show: {\"status\":\"healthy\"}")
    print()
    print("=" * 60)

if __name__ == "__main__":
    main()
