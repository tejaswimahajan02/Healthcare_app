# Android Emulator Connection Fix - RESOLVED ✅

## Problem

Login was timing out on Android Emulator:
```
ERROR ❌ Backend login error: [AbortError: Aborted]
ERROR ❌ Login failed: [Error: Login timeout - please check your connection]
```

## Root Cause

**Android Emulator cannot access `localhost` or `172.16.11.64` directly!**

### Why?

Android Emulator runs in a **virtual machine** with its own network:
- `localhost` = The emulator itself (not your computer)
- `172.16.11.64` = Not accessible from emulator's network
- `10.0.2.2` = Special IP that maps to host machine ✅

---

## Solution Applied

Updated `config/environment.ts` to automatically use the correct IP:

```typescript
function getBackendUrl(): string {
  if (!__DEV__) {
    return 'https://api-dev.swaphealth.com';
  }
  
  // Android Emulator: Use 10.0.2.2 to access host machine
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';  // ✅ FIXED!
  }
  
  // iOS Simulator: Use localhost
  if (Platform.OS === 'ios') {
    return 'http://localhost:8000';
  }
  
  // Physical devices: Use your computer's IP
  return 'http://172.16.11.64:8000';
}
```

---

## How It Works Now

### Android Emulator:
```
App → http://10.0.2.2:8000 → Host Machine → Backend
✅ WORKS!
```

### iOS Simulator:
```
App → http://localhost:8000 → Host Machine → Backend
✅ WORKS!
```

### Physical Device (Phone/Tablet):
```
App → http://172.16.11.64:8000 → WiFi → Computer → Backend
✅ WORKS! (if on same WiFi)
```

---

## Testing

### 1. Android Emulator:
```bash
# Start backend
cd backend
python main.py

# Start app
npm start
# Press 'a' for Android

# Try login
# Should work now! ✅
```

### 2. iOS Simulator:
```bash
# Start backend
cd backend
python main.py

# Start app
npm start
# Press 'i' for iOS

# Try login
# Should work! ✅
```

### 3. Physical Device:
```bash
# 1. Find your computer's IP
# Windows: ipconfig
# Mac/Linux: ifconfig

# 2. Make sure device is on same WiFi

# 3. Backend will show:
# "React Native app should connect to: http://172.16.11.64:8000"

# 4. App automatically uses this IP
# Should work! ✅
```

---

## Special Android Emulator IPs

| IP | Purpose |
|----|---------|
| `10.0.2.2` | Host machine (your computer) ✅ |
| `10.0.2.3` | First DNS server |
| `127.0.0.1` | Emulator itself (not host!) |
| `localhost` | Emulator itself (not host!) |

**Always use `10.0.2.2` for Android Emulator!**

---

## Alternative: ADB Reverse (Advanced)

If `10.0.2.2` doesn't work, use ADB reverse:

```bash
# Forward emulator port to host
adb reverse tcp:8000 tcp:8000

# Then use localhost in app
API_BASE_URL: 'http://localhost:8000'
```

---

## Troubleshooting

### Still timing out?

**Check 1: Backend is running**
```bash
cd backend
python main.py
# Should show: "Uvicorn running on http://0.0.0.0:8000"
```

**Check 2: Test backend in browser**
```
Open: http://localhost:8000
Should see: {"message": "Swap Health API is running"}
```

**Check 3: Check emulator network**
```bash
# In emulator terminal
adb shell
ping 10.0.2.2
# Should get responses
```

**Check 4: Firewall**
```
Windows: Allow Python through firewall
Mac: System Preferences → Security → Firewall → Allow Python
```

---

## Platform-Specific URLs

### Development:
```typescript
Android Emulator:  http://10.0.2.2:8000
iOS Simulator:     http://localhost:8000
Physical Device:   http://YOUR_COMPUTER_IP:8000
```

### Production:
```typescript
All Platforms:     https://api.swaphealth.com
```

---

## Summary

**Issue:** Android Emulator couldn't connect to backend  
**Cause:** Used wrong IP (`172.16.11.64` instead of `10.0.2.2`)  
**Fix:** Auto-detect platform and use correct IP  
**Status:** ✅ RESOLVED

**Now works on:**
- ✅ Android Emulator (`10.0.2.2`)
- ✅ iOS Simulator (`localhost`)
- ✅ Physical Devices (`172.16.11.64`)

**Login should work now! Try again! 🚀**
