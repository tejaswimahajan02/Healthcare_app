# Quick Start Guide - Swap Health App

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- Python 3.8+ installed
- Expo CLI installed (`npm install -g expo-cli`)
- Mobile device or emulator

---

## Step 1: Start Backend Server

```bash
cd backend
python main.py
```

**Expected Output:**
```
✅ TensorFlow configuration loaded
🔧 Initializing pose analysis system...
✅ Pose analysis system initialized successfully
🚀 Starting Swap Health API server...
📋 Available endpoints:
- GET  /                           - Health check
- POST /auth/register              - User registration
- POST /auth/login                 - User login
- POST /api/medical-profile        - Save medical profile
- POST /api/analyze-frame          - Real-time pose analysis
🌐 Server will be available at: http://0.0.0.0:8000
📱 React Native app should connect to: http://172.16.11.64:8000
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Important:** Note the IP address shown (e.g., `172.16.11.64:8000`)

---

## Step 2: Configure Frontend

Update `config/environment.ts` with your backend IP:

```typescript
API_BASE_URL: 'http://172.16.11.64:8000'  // Use IP from backend startup
```

---

## Step 3: Install Dependencies

```bash
npm install
```

---

## Step 4: Start React Native App

```bash
npm start
```

Then:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app on physical device

---

## Step 5: First Time Setup

### Register New User:

1. **Welcome Screen** → Click "Get Started"
2. **Auth Screen** → Click "Sign Up"
3. **Registration Form:**
   - First Name: `John`
   - Last Name: `Doe`
   - Email: `john@example.com`
   - Password: `password123`
   - Confirm Password: `password123`
   - Date of Birth: `1990-01-01` (optional)
   - Phone: `+1234567890` (optional)
4. Click **"Create Account"**

### Complete Profile Setup:

5. **Step 1 - Basic Health:**
   - Weight: `70` kg
   - Height: `175` cm
   - Date of Birth: Select from calendar
   - Phone: Enter number

6. **Step 2 - Medical Conditions:**
   - Select any conditions from dropdown
   - Add custom diseases if needed
   - List allergies

7. **Step 3 - Medical History:**
   - Current medications
   - Past surgeries
   - Family history

8. **Step 4 - Lifestyle:**
   - Smoking: Never/Former/Current
   - Exercise: Sedentary/Light/Moderate/Active
   - Emergency Contact info

9. Click **"Complete Setup"**

### Dashboard:

10. ✅ You're in! Dashboard shows:
    - Health Score
    - Today's Activity
    - Achievements
    - Recommendations

---

## Step 6: Test Auto-Login

1. Close the app completely
2. Reopen the app
3. ✅ Should automatically login to Dashboard (no auth screen!)

---

## Features to Try

### 1. Exercise Tracking
- Click "Exercise" tab at bottom
- Select exercise type (Squats, Push-ups, etc.)
- Start workout
- Camera analyzes your form in real-time
- Get accuracy scores and feedback

### 2. AI Chatbot
- Click "AI Assistant" tab
- Ask health questions
- Get personalized advice

### 3. Health Monitoring
- Click "Monitor" tab
- View health trends
- Track progress over time

### 4. Profile Management
- Click profile icon (top right)
- View/edit medical profile
- Update health goals

---

## Demo Credentials

For quick testing, use demo account:

**Email:** `demo@swaphealth.com`  
**Password:** `demo123`

---

## Troubleshooting

### Backend Not Starting:
```bash
# Install dependencies
pip install fastapi uvicorn python-multipart opencv-python numpy bcrypt pyjwt

# Run again
python main.py
```

### Frontend Connection Error:
1. Check backend is running
2. Verify IP in `config/environment.ts` matches backend IP
3. Make sure phone/emulator is on same network

### "Email already registered":
- Use different email
- Or delete user from backend database:
```bash
cd backend
rm swap_health.db
python main.py  # Will recreate database
```

### App Not Auto-Logging In:
- Make sure you logged in at least once
- Check AsyncStorage has data
- Try logout and login again

### Height Error During Registration:
- ✅ FIXED! Height is now collected in profile setup, not registration

---

## File Structure

```
swap-health/
├── backend/
│   ├── main.py                 # Backend API server
│   ├── swap_health.db          # SQLite database
│   └── requirements.txt        # Python dependencies
├── Components/
│   ├── Auth/                   # Login/Register screens
│   ├── Dashboard/              # Main dashboard
│   ├── Exercise/               # Exercise tracking
│   ├── Profile/                # Medical profile
│   └── Chatbot/                # AI assistant
├── services/
│   ├── authService.ts          # Backend auth service
│   └── networkConfig.ts        # API configuration
├── config/
│   └── environment.ts          # Backend URL config
└── docs/
    ├── BACKEND_ONLY_DATABASE.md
    └── QUICK_START_GUIDE.md
```

---

## Key Changes (Latest Update)

### ✅ Backend-Only Database:
- Removed AsyncStorage for user data
- All data stored in backend SQLite
- Single source of truth

### ✅ Device Recognition:
- Auto-login on app restart
- Device ID stored locally
- Seamless user experience

### ✅ Fixed Height Error:
- Height collected in profile setup
- Not required during registration
- Proper validation

---

## Next Steps

1. ✅ Register and complete profile
2. ✅ Try exercise tracking
3. ✅ Test auto-login
4. ✅ Explore all features
5. 🎉 Enjoy your health journey!

---

## Support

If you encounter issues:
1. Check backend is running
2. Verify IP configuration
3. Check console logs
4. Review troubleshooting section

**Happy Health Tracking! 💪🏃‍♂️🧘‍♀️**
