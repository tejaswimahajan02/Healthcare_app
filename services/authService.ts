// Backend-Only Authentication Service
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from '../config/environment';
import * as Device from 'expo-device';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  healthFocus?: string[];
  dateOfBirth?: string;
  phoneNumber?: string;
}

const DEVICE_ID_KEY = '@swap_health_device_id';
const STORED_USER_KEY = '@swap_health_stored_user';

class BackendAuthService {
  private deviceId: string | null = null;

  // Initialize device ID for auto-login
  async initializeDevice(): Promise<string> {
    try {
      // Check if device ID already exists
      let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
      
      if (!deviceId) {
        // Generate unique device ID
        deviceId = `${Device.modelName}_${Device.osName}_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
      }
      
      this.deviceId = deviceId;
      console.log('📱 Device ID:', deviceId);
      return deviceId;
    } catch (error) {
      console.error('Error initializing device:', error);
      return `fallback_${Date.now()}`;
    }
  }

  // Check if user is already logged in on this device
  async checkStoredUser(): Promise<User | null> {
    try {
      const storedUserData = await AsyncStorage.getItem(STORED_USER_KEY);
      if (storedUserData) {
        const user = JSON.parse(storedUserData);
        console.log('✅ Found stored user on device:', user.email);
        return user;
      }
      return null;
    } catch (error) {
      console.error('Error checking stored user:', error);
      return null;
    }
  }

  // Store user on device for auto-login
  async storeUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(STORED_USER_KEY, JSON.stringify(user));
      console.log('✅ User stored on device');
    } catch (error) {
      console.error('Error storing user:', error);
    }
  }

  // Clear stored user (logout)
  async clearStoredUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORED_USER_KEY);
      console.log('✅ User cleared from device');
    } catch (error) {
      console.error('Error clearing user:', error);
    }
  }

  async login(email: string, password: string): Promise<User> {
    console.log('🔐 Backend Login attempt:', { email });
    console.log('🌐 Backend URL:', config.API_BASE_URL);
    
    try {
      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${config.API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }

      const data = await response.json();
      
      const user: User = {
        id: data.user.id.toString(),
        email: data.user.email,
        firstName: data.user.first_name,
        lastName: data.user.last_name,
        healthFocus: data.user.health_focus ? [data.user.health_focus] : [],
        dateOfBirth: data.user.date_of_birth,
        phoneNumber: data.user.phone_number,
      };

      // Store user on device for auto-login
      await this.storeUser(user);
      
      console.log('✅ Backend login successful:', user);
      return user;
    } catch (error: any) {
      console.error('❌ Backend login error:', error);
      if (error.name === 'AbortError') {
        throw new Error('Connection timeout. Make sure:\n1. Your phone is on WiFi (not cellular)\n2. Phone and computer are on the same network\n3. Backend is running');
      }
      throw new Error(error.message || 'Login failed');
    }
  }

  async register(formData: any): Promise<User> {
    console.log('📝 Backend Register attempt:', { email: formData.email });
    
    try {
      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${config.API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          first_name: formData.firstName,
          last_name: formData.lastName,
          date_of_birth: formData.dateOfBirth || null,
          phone_number: formData.phoneNumber || null,
          health_focus: Array.isArray(formData.healthFocus) 
            ? formData.healthFocus.join(', ') 
            : formData.healthFocus || null,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }

      const data = await response.json();
      
      const user: User = {
        id: data.user.id.toString(),
        email: data.user.email,
        firstName: data.user.first_name,
        lastName: data.user.last_name,
        healthFocus: data.user.health_focus ? [data.user.health_focus] : [],
        dateOfBirth: data.user.date_of_birth,
        phoneNumber: data.user.phone_number,
      };

      // Store user on device for auto-login
      await this.storeUser(user);
      
      console.log('✅ Backend registration successful:', user);
      return user;
    } catch (error: any) {
      console.error('❌ Backend registration error:', error);
      if (error.name === 'AbortError') {
        throw new Error('Registration timeout - please check your connection');
      }
      throw new Error(error.message || 'Registration failed');
    }
  }

  async saveMedicalProfile(profileData: any): Promise<void> {
    console.log('💾 Saving medical profile to backend:', profileData);
    
    try {
      const response = await fetch(`${config.API_BASE_URL}/api/medical-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: profileData.userId,
          weight: parseFloat(profileData.weight) || 0,
          height: parseFloat(profileData.height) || 0,
          weight_unit: profileData.weightUnit || 'kg',
          height_unit: profileData.heightUnit || 'cm',
          diseases: JSON.stringify(profileData.allDiseases || []),
          allergies: profileData.allergies || '',
          medications: profileData.medications || '',
          surgeries: profileData.surgeries || '',
          family_history: profileData.familyHistory || '',
          lifestyle: JSON.stringify(profileData.lifestyle || {}),
          emergency_contact: JSON.stringify(profileData.emergencyContact || {}),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to save medical profile');
      }

      console.log('✅ Medical profile saved to backend');
    } catch (error: any) {
      console.error('❌ Error saving medical profile:', error);
      throw new Error(error.message || 'Failed to save medical profile');
    }
  }
}

export const authService = new BackendAuthService();