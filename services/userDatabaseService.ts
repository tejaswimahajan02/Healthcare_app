// User Database Service - JSON-based storage for user data and exercise tracking
import AsyncStorage from '@react-native-async-storage/async-storage';

// User Profile Structure
export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  healthFocus: string;
  createdAt: string;
  updatedAt: string;
  
  // Medical Profile
  medicalProfile: {
    height: number; // in cm
    weight: number; // in kg
    bloodType: string;
    allergies: string[];
    medications: string[];
    medicalConditions: string[];
    emergencyContact: {
      name: string;
      phone: string;
      relationship: string;
    };
  };
  
  // Health Goals
  healthGoals: {
    targetWeight?: number;
    targetSteps?: number;
    targetCalories?: number;
    targetWorkoutsPerWeek?: number;
    focusAreas: string[]; // e.g., ['weight_loss', 'muscle_gain', 'flexibility']
  };
}

// Daily Exercise Session
export interface ExerciseSession {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO timestamp
  exerciseType: string; // 'Squats', 'Push-ups', etc.
  duration: number; // in minutes
  reps: number;
  sets?: number;
  accuracy: number; // 0-100
  calories: number;
  formFeedback: {
    type: 'success' | 'warning' | 'correction';
    message: string;
    bodyPart: string;
  }[];
  completed: boolean;
}

// Daily Health Stats
export interface DailyHealthStats {
  userId: string;
  date: string; // YYYY-MM-DD
  steps: number;
  caloriesBurned: number;
  activeMinutes: number;
  heartRate: {
    average: number;
    max: number;
    min: number;
    readings: { time: string; value: number }[];
  };
  sleep: {
    duration: number; // in hours
    quality: 'poor' | 'fair' | 'good' | 'excellent';
    bedTime?: string;
    wakeTime?: string;
  };
  water: number; // glasses
  weight?: number; // daily weight log
  bloodPressure?: {
    systolic: number;
    diastolic: number;
    time: string;
  };
  exercises: ExerciseSession[];
}

// Weekly Summary
export interface WeeklySummary {
  userId: string;
  weekStart: string; // YYYY-MM-DD
  weekEnd: string;
  totalWorkouts: number;
  totalCalories: number;
  totalActiveMinutes: number;
  averageSteps: number;
  averageSleep: number;
  healthScore: number; // 0-100
  improvements: string[];
  concerns: string[];
}

class UserDatabaseService {
  private static instance: UserDatabaseService;
  private readonly USERS_KEY = '@swap_health_users';
  private readonly DAILY_STATS_KEY = '@swap_health_daily_stats';
  private readonly EXERCISE_SESSIONS_KEY = '@swap_health_exercise_sessions';
  private readonly WEEKLY_SUMMARIES_KEY = '@swap_health_weekly_summaries';

  private constructor() {}

  static getInstance(): UserDatabaseService {
    if (!UserDatabaseService.instance) {
      UserDatabaseService.instance = new UserDatabaseService();
    }
    return UserDatabaseService.instance;
  }

  // ==================== USER PROFILE METHODS ====================

  async createUser(userData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserProfile> {
    const user: UserProfile = {
      ...userData,
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const users = await this.getAllUsers();
    users.push(user);
    await AsyncStorage.setItem(this.USERS_KEY, JSON.stringify(users));

    console.log('✅ User created:', user.id);
    return user;
  }

  async getUserById(userId: string): Promise<UserProfile | null> {
    const users = await this.getAllUsers();
    return users.find(u => u.id === userId) || null;
  }

  async getUserByEmail(email: string): Promise<UserProfile | null> {
    const users = await this.getAllUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async updateUser(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const users = await this.getAllUsers();
    const index = users.findIndex(u => u.id === userId);
    
    if (index === -1) {
      throw new Error('User not found');
    }

    users[index] = {
      ...users[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    console.log('✅ User updated:', userId);
    return users[index];
  }

  async getAllUsers(): Promise<UserProfile[]> {
    try {
      const data = await AsyncStorage.getItem(this.USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading users:', error);
      return [];
    }
  }

  // ==================== EXERCISE SESSION METHODS ====================

  async logExerciseSession(session: Omit<ExerciseSession, 'id' | 'timestamp'>): Promise<ExerciseSession> {
    const exerciseSession: ExerciseSession = {
      ...session,
      id: `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      timestamp: new Date().toISOString(),
    };

    const sessions = await this.getAllExerciseSessions();
    sessions.push(exerciseSession);
    await AsyncStorage.setItem(this.EXERCISE_SESSIONS_KEY, JSON.stringify(sessions));

    // Update daily stats
    await this.updateDailyStatsWithExercise(exerciseSession);

    console.log('✅ Exercise session logged:', exerciseSession.id);
    return exerciseSession;
  }

  async getExerciseSessionsByUser(userId: string, limit?: number): Promise<ExerciseSession[]> {
    const sessions = await this.getAllExerciseSessions();
    const userSessions = sessions
      .filter(s => s.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return limit ? userSessions.slice(0, limit) : userSessions;
  }

  async getExerciseSessionsByDate(userId: string, date: string): Promise<ExerciseSession[]> {
    const sessions = await this.getAllExerciseSessions();
    return sessions.filter(s => s.userId === userId && s.date === date);
  }

  private async getAllExerciseSessions(): Promise<ExerciseSession[]> {
    try {
      const data = await AsyncStorage.getItem(this.EXERCISE_SESSIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading exercise sessions:', error);
      return [];
    }
  }

  // ==================== DAILY STATS METHODS ====================

  async getDailyStats(userId: string, date: string): Promise<DailyHealthStats> {
    const allStats = await this.getAllDailyStats();
    let stats = allStats.find(s => s.userId === userId && s.date === date);

    if (!stats) {
      // Create default stats for the day
      stats = {
        userId,
        date,
        steps: 0,
        caloriesBurned: 0,
        activeMinutes: 0,
        heartRate: {
          average: 0,
          max: 0,
          min: 0,
          readings: [],
        },
        sleep: {
          duration: 0,
          quality: 'fair',
        },
        water: 0,
        exercises: [],
      };
      allStats.push(stats);
      await AsyncStorage.setItem(this.DAILY_STATS_KEY, JSON.stringify(allStats));
    }

    return stats;
  }

  async updateDailyStats(
    userId: string,
    date: string,
    updates: Partial<DailyHealthStats>
  ): Promise<DailyHealthStats> {
    const allStats = await this.getAllDailyStats();
    const index = allStats.findIndex(s => s.userId === userId && s.date === date);

    if (index === -1) {
      // Create new entry
      const newStats: DailyHealthStats = {
        userId,
        date,
        steps: 0,
        caloriesBurned: 0,
        activeMinutes: 0,
        heartRate: { average: 0, max: 0, min: 0, readings: [] },
        sleep: { duration: 0, quality: 'fair' },
        water: 0,
        exercises: [],
        ...updates,
      };
      allStats.push(newStats);
      await AsyncStorage.setItem(this.DAILY_STATS_KEY, JSON.stringify(allStats));
      return newStats;
    }

    allStats[index] = {
      ...allStats[index],
      ...updates,
    };

    await AsyncStorage.setItem(this.DAILY_STATS_KEY, JSON.stringify(allStats));
    console.log('✅ Daily stats updated:', date);
    return allStats[index];
  }

  private async updateDailyStatsWithExercise(session: ExerciseSession): Promise<void> {
    const stats = await this.getDailyStats(session.userId, session.date);
    
    stats.exercises.push(session);
    stats.caloriesBurned += session.calories;
    stats.activeMinutes += session.duration;

    await this.updateDailyStats(session.userId, session.date, stats);
  }

  async getWeeklyStats(userId: string): Promise<DailyHealthStats[]> {
    const allStats = await this.getAllDailyStats();
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    return allStats
      .filter(s => {
        const statDate = new Date(s.date);
        return s.userId === userId && statDate >= weekAgo && statDate <= today;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  private async getAllDailyStats(): Promise<DailyHealthStats[]> {
    try {
      const data = await AsyncStorage.getItem(this.DAILY_STATS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading daily stats:', error);
      return [];
    }
  }

  // ==================== DASHBOARD DATA METHODS ====================

  async getDashboardData(userId: string): Promise<{
    user: UserProfile;
    todayStats: DailyHealthStats;
    weeklyStats: DailyHealthStats[];
    recentExercises: ExerciseSession[];
    healthScore: number;
    achievements: string[];
    recommendations: string[];
  }> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const today = new Date().toISOString().split('T')[0];
    const todayStats = await this.getDailyStats(userId, today);
    const weeklyStats = await this.getWeeklyStats(userId);
    const recentExercises = await this.getExerciseSessionsByUser(userId, 5);

    // Calculate health score
    const healthScore = this.calculateHealthScore(todayStats, weeklyStats, user);

    // Generate achievements
    const achievements = this.generateAchievements(weeklyStats, recentExercises);

    // Generate recommendations
    const recommendations = this.generateRecommendations(todayStats, weeklyStats, user);

    return {
      user,
      todayStats,
      weeklyStats,
      recentExercises,
      healthScore,
      achievements,
      recommendations,
    };
  }

  private calculateHealthScore(
    todayStats: DailyHealthStats,
    weeklyStats: DailyHealthStats[],
    user: UserProfile
  ): number {
    let score = 0;
    const maxScore = 100;

    // Exercise consistency (30 points)
    const workoutsThisWeek = weeklyStats.reduce((sum, day) => sum + day.exercises.length, 0);
    const targetWorkouts = user.healthGoals.targetWorkoutsPerWeek || 3;
    score += Math.min(30, (workoutsThisWeek / targetWorkouts) * 30);

    // Daily activity (25 points)
    const avgSteps = weeklyStats.reduce((sum, day) => sum + day.steps, 0) / weeklyStats.length;
    const targetSteps = user.healthGoals.targetSteps || 8000;
    score += Math.min(25, (avgSteps / targetSteps) * 25);

    // Sleep quality (20 points)
    const avgSleep = weeklyStats.reduce((sum, day) => sum + day.sleep.duration, 0) / weeklyStats.length;
    if (avgSleep >= 7 && avgSleep <= 9) score += 20;
    else if (avgSleep >= 6 && avgSleep <= 10) score += 15;
    else score += 10;

    // Exercise accuracy (15 points)
    const recentAccuracy = weeklyStats
      .flatMap(day => day.exercises)
      .reduce((sum, ex) => sum + ex.accuracy, 0) / Math.max(1, weeklyStats.flatMap(day => day.exercises).length);
    score += (recentAccuracy / 100) * 15;

    // Consistency (10 points)
    const activeDays = weeklyStats.filter(day => day.exercises.length > 0 || day.steps > 3000).length;
    score += (activeDays / 7) * 10;

    return Math.round(Math.min(maxScore, score));
  }

  private generateAchievements(weeklyStats: DailyHealthStats[], recentExercises: ExerciseSession[]): string[] {
    const achievements: string[] = [];

    const totalWorkouts = weeklyStats.reduce((sum, day) => sum + day.exercises.length, 0);
    if (totalWorkouts >= 5) achievements.push('🏆 Workout Warrior - 5+ workouts this week!');
    if (totalWorkouts >= 3) achievements.push('💪 Consistent Performer - 3+ workouts this week');

    const avgAccuracy = recentExercises.reduce((sum, ex) => sum + ex.accuracy, 0) / Math.max(1, recentExercises.length);
    if (avgAccuracy >= 90) achievements.push('🎯 Perfect Form - 90%+ accuracy average');
    if (avgAccuracy >= 80) achievements.push('✨ Great Technique - 80%+ accuracy');

    const totalCalories = weeklyStats.reduce((sum, day) => sum + day.caloriesBurned, 0);
    if (totalCalories >= 2000) achievements.push('🔥 Calorie Crusher - 2000+ calories burned');

    const activeDays = weeklyStats.filter(day => day.exercises.length > 0).length;
    if (activeDays === 7) achievements.push('⭐ Perfect Week - Active every day!');

    return achievements.length > 0 ? achievements : ['🌟 Keep going! Your first achievement is just around the corner'];
  }

  private generateRecommendations(
    todayStats: DailyHealthStats,
    weeklyStats: DailyHealthStats[],
    user: UserProfile
  ): string[] {
    const recommendations: string[] = [];

    // Exercise recommendations
    const workoutsThisWeek = weeklyStats.reduce((sum, day) => sum + day.exercises.length, 0);
    if (workoutsThisWeek < 3) {
      recommendations.push('Try to complete at least 3 workouts this week for optimal health');
    }

    // Sleep recommendations
    const avgSleep = weeklyStats.reduce((sum, day) => sum + day.sleep.duration, 0) / weeklyStats.length;
    if (avgSleep < 7) {
      recommendations.push('Aim for 7-9 hours of sleep per night for better recovery');
    }

    // Activity recommendations
    if (todayStats.steps < 5000) {
      recommendations.push('Take a walk! Try to reach 8,000 steps today');
    }

    // Hydration
    if (todayStats.water < 6) {
      recommendations.push('Stay hydrated! Drink at least 8 glasses of water daily');
    }

    // Exercise variety
    const exerciseTypes = new Set(weeklyStats.flatMap(day => day.exercises.map(ex => ex.exerciseType)));
    if (exerciseTypes.size < 3) {
      recommendations.push('Try different exercises to work various muscle groups');
    }

    return recommendations.length > 0 ? recommendations : ['Great job! Keep up the excellent work! 🎉'];
  }

  // ==================== UTILITY METHODS ====================

  async clearAllData(): Promise<void> {
    await AsyncStorage.multiRemove([
      this.USERS_KEY,
      this.DAILY_STATS_KEY,
      this.EXERCISE_SESSIONS_KEY,
      this.WEEKLY_SUMMARIES_KEY,
    ]);
    console.log('✅ All data cleared');
  }

  async exportUserData(userId: string): Promise<string> {
    const user = await this.getUserById(userId);
    const sessions = await this.getExerciseSessionsByUser(userId);
    const weeklyStats = await this.getWeeklyStats(userId);

    const exportData = {
      user,
      exerciseSessions: sessions,
      weeklyStats,
      exportedAt: new Date().toISOString(),
    };

    return JSON.stringify(exportData, null, 2);
  }
}

export const userDatabaseService = UserDatabaseService.getInstance();
