# Mobile Device Connection Fix

## Problem
When using a physical Android device with Expo, the app cannot connect to the backend server running on your computer, resulting in login timeout errors.

## Root Cause
Physical devices need to connect to your computer's actual IP address on the local network, not `localhost` or `10.0.2.2` (which only work for emulators).

## Solution Applied

### 1. Updated IP Address
✅ Changed backend URL from `172.16.11.64` to `10.118.161.169` (your current IP)

Files updated:
- `config/environment.ts`
- `services/networkConfig.ts`

### 2. Firewall Configuration Required

**IMPORTANT:** You must allow incoming connections on port 8000 through Windows Firewall.

#### Option A: Quick Fix (Temporary)
Run this command in PowerShell as Administrator:
```powershell
New-NetFirewallRule -DisplayName "Python Backend Port 8000" -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow
```

#### Option B: Manual Configuration
1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → Next
5. Select "TCP" and enter "8000" → Next
6. Select "Allow the connection" → Next
7. Check all profiles (Domain, Private, Public) → Next
8. Name it "Python Backend Port 8000" → Finish

### 3. Verify Connection

#### From your computer:
```bash
curl http://10.118.161.169:8000/
```

#### From your phone's browser:
Open: `http://10.118.161.169:8000/`

You should see: `{"message":"Swap Health API is running","status":"ok","port":8000}`

### 4. Restart Expo App
After making these changes:
1. Close the Expo app completely on your phone
2. Restart the Expo development server: `npx expo start`
3. Reopen the app on your phone
4. Try logging in again

## Checklist
- [x] Updated IP address in config files
- [ ] Added Windows Firewall rule for port 8000
- [ ] Verified backend is accessible from phone's browser
- [ ] Restarted Expo app
- [ ] Both phone and computer are on the same WiFi network

## Troubleshooting

### Still can't connect?

1. **Check WiFi Network**
   - Ensure phone and computer are on the SAME WiFi network
   - Some public/corporate WiFi networks block device-to-device communication

2. **Check Backend is Running**
   ```bash
   cd backend
   python main.py
   ```

3. **Check IP Address**
   Your IP might change if you reconnect to WiFi. Run:
   ```bash
   ipconfig | findstr /i "IPv4"
   ```

4. **Test from Phone Browser**
   Open `http://10.118.161.169:8000/` in your phone's browser
   - If it works: App configuration issue
   - If it doesn't work: Network/firewall issue

5. **Alternative: Use ADB Reverse (Android only)**
   ```bash
   adb reverse tcp:8000 tcp:8000
   ```
   Then use `http://localhost:8000` in the app

## Notes
- The IP address `10.118.161.169` is specific to your current network
- If you change WiFi networks, you'll need to update the IP again
- For production, use a proper domain name and HTTPS
