# React Native Integration Guide

## Overview

This guide explains how the React Native app connects to the refactored fitness tracking backend.

## Architecture

```
React Native App
    ↓
services/fitnessApi.ts (API Client)
    ↓
HTTP/REST
    ↓
Backend API (FastAPI)
    ↓
Database (SQLite)
```

## Setup

### 1. Configure Backend URL

Edit `config/environment.ts`:

```typescript
// For physical devices, update this with your computer's IP
const PHYSICAL_DEVICE_IP = '192.168.1.100'; // Your actual IP

// Find your IP:
// Windows: ipconfig
// Mac/Linux: ifconfig
// Look for IPv4 address on your WiFi adapter
```

**Important**: Both your phone and computer must be on the same WiFi network!

### 2. Start Backend Server

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Note: `--host 0.0.0.0` allows connections from other devices on your network.

### 3. Test Connection

```bash
# From your phone's browser, visit:
http://YOUR_IP:8000/health

# Should return: {"status":"healthy"}
```

## API Service Usage

### Import the API Client

```typescript
import { fitnessApi, FitnessApiHelpers } from '../services/fitnessApi';
```

### Check Backend Availability

```typescript
const isAvailable = await FitnessApiHelpers.isBackendAvailable();
if (!isAvailable) {
  Alert.alert('Backend Offline', 'Please start the backend server');
}
```

### Create/Get User

```typescript
try {
  const user = await fitnessApi.createUser(
    'user@example.com',
    'John Doe'
  );
  console.log('User created:', user);
} catch (error) {
  console.error('Error:', error);
}
```

### List Available Exercises

```typescript
const exercises = await fitnessApi.listExercises();
console.log('Available exercises:', exercises);

// Example output:
// [
//   {
//     id: 1,
//     name: 'Squat',
//     exercise_type: 'squat',
//     default_reps: 15,
//     default_sets: 3,
//     ...
//   },
//   ...
// ]
```

### Start a Workout

```typescript
const workout = await fitnessApi.startWorkout(
  userId,
  'squat' // exercise_type
);

console.log('Workout started:', workout);
// {
//   workout_id: 1,
//   user_id: 1,
//   exercise: { ... },
//   started_at: '2024-01-01T10:00:00'
// }
```

### Log Exercise Set

```typescript
await fitnessApi.logExerciseSet(workoutId, {
  set_number: 1,
  reps_completed: 10,
  reps_target: 10,
  avg_form_score: 85.5,
  angles_data: {
    left: 95.2,
    right: 93.8
  },
  stage_transitions: ['up', 'down', 'up', 'down', ...]
});
```

### Log Individual Rep

```typescript
await fitnessApi.logRep(workoutId, {
  rep_number: 1,
  form_score: 87.0,
  angles: { left: 95.2, right: 93.8 },
  warnings: ['Good depth!', 'Keep knees aligned'],
  duration_ms: 2500
});
```

### Complete Workout

```typescript
const summary = await fitnessApi.completeWorkout(
  workoutId,
  180 // duration in seconds
);

console.log('Workout completed:', summary);
// {
//   workout_id: 1,
//   status: 'completed',
//   duration_seconds: 180,
//   total_sets: 3,
//   total_reps: 30,
//   avg_form_score: 85.5
// }
```

### Get User Stats

```typescript
const stats = await fitnessApi.getUserStats(userId);

console.log('User stats:', stats);
// {
//   total_workouts: 10,
//   total_duration: 1800,
//   total_reps: 150,
//   avg_form_score: 85.5,
//   exercise_distribution: [...]
// }
```

### Get Workout History

```typescript
const history = await fitnessApi.getWorkoutHistory(userId, 10);

console.log('Recent workouts:', history);
// [
//   {
//     id: 1,
//     exercise_name: 'Squat',
//     started_at: '2024-01-01T10:00:00',
//     duration_seconds: 180,
//     sets_completed: 3,
//     avg_form_score: 85.5
//   },
//   ...
// ]
```

## Integration with Exercise Tracker

### Update ExerciseTracker Component

```typescript
import { fitnessApi } from '../../services/fitnessApi';

const ExerciseTracker = ({ userId, onWorkoutComplete }) => {
  const [workoutId, setWorkoutId] = useState<number | null>(null);
  const [currentSet, setCurrentSet] = useState(1);
  const [reps, setReps] = useState(0);

  // Start workout when exercise begins
  const handleStartExercise = async (exerciseType: string) => {
    try {
      const workout = await fitnessApi.startWorkout(userId, exerciseType);
      setWorkoutId(workout.workout_id);
      console.log('Workout started:', workout.workout_id);
    } catch (error) {
      console.error('Failed to start workout:', error);
      Alert.alert('Error', 'Failed to start workout');
    }
  };

  // Log each completed set
  const handleSetComplete = async (setData: {
    reps: number;
    formScore: number;
    angles: any;
  }) => {
    if (!workoutId) return;

    try {
      await fitnessApi.logExerciseSet(workoutId, {
        set_number: currentSet,
        reps_completed: setData.reps,
        reps_target: 10,
        avg_form_score: setData.formScore,
        angles_data: setData.angles,
      });
      
      setCurrentSet(prev => prev + 1);
      console.log(`Set ${currentSet} logged`);
    } catch (error) {
      console.error('Failed to log set:', error);
    }
  };

  // Complete workout when done
  const handleWorkoutComplete = async (duration: number) => {
    if (!workoutId) return;

    try {
      const summary = await fitnessApi.completeWorkout(workoutId, duration);
      
      // Calculate calories
      const calories = FitnessApiHelpers.calculateCalories(
        exerciseType,
        duration / 60,
        summary.total_reps
      );

      onWorkoutComplete({
        ...summary,
        calories,
        exerciseType,
        duration,
      });
    } catch (error) {
      console.error('Failed to complete workout:', error);
    }
  };

  // ... rest of component
};
```

## Integration with Dashboard

### Update ModernDashboard Component

```typescript
import { fitnessApi } from '../../services/fitnessApi';

const ModernDashboard = ({ userData }) => {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadUserData();
  }, [userData.id]);

  const loadUserData = async () => {
    try {
      // Load user stats
      const userStats = await fitnessApi.getUserStats(userData.id);
      setStats(userStats);

      // Load workout history
      const workoutHistory = await fitnessApi.getWorkoutHistory(userData.id, 10);
      setHistory(workoutHistory);

      // Update UI with real data
      updateDashboardWithStats(userStats, workoutHistory);
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const updateDashboardWithStats = (stats, history) => {
    // Update today's stats
    setTodayStats({
      steps: calculateStepsFromWorkouts(history),
      caloriesBurned: calculateTotalCalories(history),
      exercises: history,
      activeMinutes: stats.total_duration / 60,
      heartRate: 72,
    });

    // Update weekly data
    const weeklyCalories = calculateWeeklyCalories(history);
    setWeeklyData(weeklyCalories);
  };

  // ... rest of component
};
```

## Helper Functions

### Calculate Calories

```typescript
const calories = FitnessApiHelpers.calculateCalories(
  'squat',
  10, // minutes
  30  // reps
);
// Returns: 110 calories
```

### Format Duration

```typescript
const formatted = FitnessApiHelpers.formatDuration(180);
// Returns: "3m 0s"
```

### Format Form Score

```typescript
const formatted = FitnessApiHelpers.formatFormScore(92);
// Returns: "92% 🔥"
```

## Error Handling

### Network Errors

```typescript
try {
  const exercises = await fitnessApi.listExercises();
} catch (error) {
  if (error.message === 'Request timeout') {
    Alert.alert('Timeout', 'Request took too long');
  } else if (error.message.includes('Network')) {
    Alert.alert('Network Error', 'Check your connection');
  } else {
    Alert.alert('Error', error.message);
  }
}
```

### Backend Offline

```typescript
const isAvailable = await FitnessApiHelpers.isBackendAvailable();

if (!isAvailable) {
  // Show offline mode UI
  // Use cached data
  // Queue requests for later
}
```

## Offline Support

### Cache Data Locally

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cache exercises
const exercises = await fitnessApi.listExercises();
await AsyncStorage.setItem('exercises', JSON.stringify(exercises));

// Load from cache when offline
const cached = await AsyncStorage.getItem('exercises');
if (cached) {
  const exercises = JSON.parse(cached);
}
```

### Queue Workout Data

```typescript
// When offline, queue workout data
const queueWorkout = async (workoutData) => {
  const queue = await AsyncStorage.getItem('workout_queue') || '[]';
  const workouts = JSON.parse(queue);
  workouts.push(workoutData);
  await AsyncStorage.setItem('workout_queue', JSON.stringify(workouts));
};

// Sync when back online
const syncQueuedWorkouts = async () => {
  const queue = await AsyncStorage.getItem('workout_queue') || '[]';
  const workouts = JSON.parse(queue);
  
  for (const workout of workouts) {
    try {
      await fitnessApi.startWorkout(workout.userId, workout.exerciseType);
      // ... log sets and complete
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }
  
  // Clear queue
  await AsyncStorage.setItem('workout_queue', '[]');
};
```

## Testing

### Test Backend Connection

```typescript
// Add to your app's startup
useEffect(() => {
  testBackendConnection();
}, []);

const testBackendConnection = async () => {
  try {
    const isAvailable = await FitnessApiHelpers.isBackendAvailable();
    
    if (isAvailable) {
      console.log('✅ Backend connected');
      
      // Test API calls
      const exercises = await fitnessApi.listExercises();
      console.log(`✅ Loaded ${exercises.length} exercises`);
    } else {
      console.log('❌ Backend offline');
      Alert.alert(
        'Backend Offline',
        'Please start the backend server:\ncd backend && uvicorn main:app --reload --host 0.0.0.0 --port 8000'
      );
    }
  } catch (error) {
    console.error('❌ Connection test failed:', error);
  }
};
```

## Troubleshooting

### Cannot Connect to Backend

1. **Check IP address** in `config/environment.ts`
2. **Verify same WiFi** - Phone and computer on same network
3. **Check firewall** - Allow port 8000
4. **Test in browser** - Visit `http://YOUR_IP:8000/health`
5. **Check backend logs** - Look for errors in terminal

### Timeout Errors

- Increase timeout in `config/environment.ts`
- Check network speed
- Reduce video quality/frame rate

### Data Not Saving

- Check backend logs for errors
- Verify database file exists
- Check API response status codes
- Enable debug mode to see requests

## Best Practices

1. **Always check backend availability** before making requests
2. **Cache data locally** for offline support
3. **Show loading states** during API calls
4. **Handle errors gracefully** with user-friendly messages
5. **Log API calls** in development mode
6. **Use TypeScript types** for type safety
7. **Implement retry logic** for failed requests
8. **Queue data when offline** and sync later

## Next Steps

1. Implement offline mode with AsyncStorage
2. Add real-time sync with WebSockets
3. Implement push notifications for workout reminders
4. Add social features (share workouts, leaderboards)
5. Integrate with health apps (Apple Health, Google Fit)

---

**Need Help?**
- Check backend logs: Terminal running uvicorn
- Check app logs: React Native debugger
- Review API docs: `http://localhost:8000/docs`
- Read integration guide: `docs/INTEGRATION_GUIDE.md`
