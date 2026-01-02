/**
 * Fitness API Service
 * Connects React Native app to the refactored backend
 * Handles all API calls for users, exercises, workouts, and stats
 */

import { config } from '../config/environment';

// Types
export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface Exercise {
  id: number;
  name: string;
  exercise_type: string;
  description: string;
  target_muscles: string[];
  difficulty: string;
  default_reps: number;
  default_sets: number;
  instructions: string[];
}

export interface Workout {
  id: number;
  user_id: number;
  exercise_id: number;
  started_at: string;
  completed_at?: string;
  duration_seconds?: number;
  status: 'in_progress' | 'completed';
}

export interface ExerciseSet {
  set_number: number;
  reps_completed: number;
  reps_target: number;
  avg_form_score: number;
  angles_data?: Record<string, number>;
  stage_transitions?: string[];
}

export interface RepDetail {
  rep_number: number;
  form_score: number;
  angles: Record<string, number>;
  warnings: string[];
  duration_ms: number;
}

export interface UserStats {
  total_workouts: number;
  total_duration: number;
  total_reps: number;
  avg_form_score: number;
  exercise_distribution: Array<{
    name: string;
    exercise_type: string;
    count: number;
  }>;
}

export interface WorkoutHistory {
  id: number;
  exercise_name: string;
  exercise_type: string;
  started_at: string;
  completed_at: string;
  duration_seconds: number;
  sets_completed: number;
  avg_form_score: number;
}

export interface WorkoutSummary {
  workout_id: number;
  exercise_name: string;
  exercise_type: string;
  started_at: string;
  completed_at?: string;
  duration_seconds: number;
  status: string;
  total_sets: number;
  total_reps: number;
  avg_form_score: number;
  sets: any[];
}

// API Client Class
class FitnessApiClient {
  private baseUrl: string;
  private timeout: number;

  constructor() {
    this.baseUrl = config.API_BASE_URL;
    this.timeout = config.BACKEND_TIMEOUT;
  }

  // Helper method for making requests
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      
      throw error;
    }
  }

  // User endpoints
  async createUser(email: string, name: string): Promise<User> {
    return this.request<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify({ email, name }),
    });
  }

  async getUser(userId: number): Promise<User> {
    return this.request<User>(`/api/users/${userId}`);
  }

  async getUserStats(userId: number): Promise<UserStats> {
    return this.request<UserStats>(`/api/users/${userId}/stats`);
  }

  async getWorkoutHistory(userId: number, limit: number = 10): Promise<WorkoutHistory[]> {
    return this.request<WorkoutHistory[]>(`/api/users/${userId}/workouts?limit=${limit}`);
  }

  // Exercise endpoints
  async listExercises(): Promise<Exercise[]> {
    return this.request<Exercise[]>('/api/exercises');
  }

  async getExercise(exerciseId: number): Promise<Exercise> {
    return this.request<Exercise>(`/api/exercises/${exerciseId}`);
  }

  async getExerciseByType(exerciseType: string): Promise<Exercise> {
    return this.request<Exercise>(`/api/exercises/type/${exerciseType}`);
  }

  // Workout endpoints
  async startWorkout(userId: number, exerciseType: string): Promise<{
    workout_id: number;
    user_id: number;
    exercise: Exercise;
    started_at: string;
  }> {
    return this.request('/api/workouts/start', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, exercise_type: exerciseType }),
    });
  }

  async logExerciseSet(workoutId: number, setData: ExerciseSet): Promise<{
    stat_id: number;
    set_number: number;
  }> {
    return this.request(`/api/workouts/${workoutId}/sets`, {
      method: 'POST',
      body: JSON.stringify(setData),
    });
  }

  async logRep(workoutId: number, repData: RepDetail): Promise<{
    rep_id: number;
    rep_number: number;
  }> {
    return this.request(`/api/workouts/${workoutId}/reps`, {
      method: 'POST',
      body: JSON.stringify(repData),
    });
  }

  async completeWorkout(workoutId: number, durationSeconds: number): Promise<{
    workout_id: number;
    status: string;
    duration_seconds: number;
    total_sets: number;
    total_reps: number;
    avg_form_score: number;
  }> {
    return this.request(`/api/workouts/${workoutId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ duration_seconds: durationSeconds }),
    });
  }

  async getWorkout(workoutId: number): Promise<{
    workout: Workout;
    stats: any[];
  }> {
    return this.request(`/api/workouts/${workoutId}`);
  }

  async getWorkoutSummary(workoutId: number): Promise<WorkoutSummary> {
    return this.request<WorkoutSummary>(`/api/workouts/${workoutId}/summary`);
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/health');
  }
}

// Export singleton instance
export const fitnessApi = new FitnessApiClient();

// Export helper functions
export const FitnessApiHelpers = {
  /**
   * Check if backend is reachable
   */
  async isBackendAvailable(): Promise<boolean> {
    try {
      const response = await fitnessApi.healthCheck();
      return response.status === 'healthy';
    } catch (error) {
      console.error('Backend health check failed:', error);
      return false;
    }
  },

  /**
   * Get or create user by email
   */
  async getOrCreateUser(email: string, name: string): Promise<User> {
    try {
      // Try to create user (will fail if exists)
      return await fitnessApi.createUser(email, name);
    } catch (error: any) {
      // If user exists, this is expected
      if (error.message.includes('already')) {
        // In a real app, you'd have a getUserByEmail endpoint
        // For now, we'll return a mock user
        console.log('User already exists');
        throw error;
      }
      throw error;
    }
  },

  /**
   * Calculate calories burned based on exercise and duration
   */
  calculateCalories(exerciseType: string, durationMinutes: number, reps: number): number {
    const caloriesPerMinute: Record<string, number> = {
      squat: 8,
      push_up: 7,
      hammer_curl: 5,
      chair_yoga: 3,
      breathing_exercise: 2,
    };

    const baseCalories = (caloriesPerMinute[exerciseType] || 5) * durationMinutes;
    const repBonus = reps * 0.5; // 0.5 calories per rep
    
    return Math.round(baseCalories + repBonus);
  },

  /**
   * Format workout duration
   */
  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes === 0) {
      return `${remainingSeconds}s`;
    }
    
    return `${minutes}m ${remainingSeconds}s`;
  },

  /**
   * Get exercise difficulty color
   */
  getDifficultyColor(difficulty: string): string {
    const colors: Record<string, string> = {
      beginner: '#10b981',
      intermediate: '#f59e0b',
      advanced: '#ef4444',
    };
    
    return colors[difficulty] || colors.beginner;
  },

  /**
   * Format form score with emoji
   */
  formatFormScore(score: number): string {
    if (score >= 90) return `${score}% 🔥`;
    if (score >= 80) return `${score}% 💪`;
    if (score >= 70) return `${score}% 👍`;
    return `${score}% 📈`;
  },
};

export default fitnessApi;
