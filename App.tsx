import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import WelcomeScreen from './Components/Welcome';
import UniversalAuthScreen from './Components/Auth/UniversalAuthScreen';
import ModernDashboard from './Components/Dashboard/ModernDashboard';
import PatientMedicalProfile from './Components/Profile/PatientMedicalProfile';
import { authService } from './services/authService';

// Enhanced app state type to include profile setup and profile view
type AppState = 'loading' | 'welcome' | 'auth' | 'profile_setup' | 'dashboard' | 'profile_view';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  healthFocus?: string[];
  hasCompletedProfile?: boolean;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [medicalProfileData, setMedicalProfileData] = useState<any>(null);

  // Wrap entire app with SafeAreaProvider
  const renderApp = () => {
    return (
      <SafeAreaProvider>
        {renderContent()}
      </SafeAreaProvider>
    );
  };

  const renderContent = () => {

  // Initialize app
  useEffect(() => {
    const initApp = async () => {
      // Initialize device ID
      await authService.initializeDevice();
      
      // Check if user is already logged in on this device
      const storedUser = await authService.checkStoredUser();
      
      if (storedUser) {
        console.log('✅ Auto-login: User found on device');
        setUser(storedUser);
        setAppState('dashboard');
      } else {
        // First time user - show welcome
        setAppState('welcome');
      }
    };

    initApp();
  }, []);

  const handleWelcomeComplete = () => {
    setShowWelcome(false);
    setAppState('auth');
  };

  const handleAuthSuccess = (userData: any) => {
    console.log('Authentication successful:', userData);

    const user: User = {
      id: userData.id || `user_${Date.now()}`,
      email: userData.email,
      firstName: userData.firstName || 'User',
      lastName: userData.lastName || '',
      dateOfBirth: userData.dateOfBirth,
      phoneNumber: userData.phoneNumber,
      healthFocus: userData.healthFocus,
      hasCompletedProfile: false // New users need to complete their profile
    };

    setUser(user);
    // Redirect to profile setup instead of dashboard for new users
    setAppState('profile_setup');
  };

  const handleProfileSetupComplete = (profileData: any) => {
    console.log('Profile setup completed:', profileData);
    setMedicalProfileData(profileData);
    
    // Update user to mark profile as completed
    if (user) {
      setUser({ ...user, hasCompletedProfile: true });
    }
    
    setAppState('dashboard');
  };

  const handleSkipProfileSetup = () => {
    // Allow users to skip profile setup and complete it later
    if (user) {
      setUser({ ...user, hasCompletedProfile: false });
    }
    setAppState('dashboard');
  };

  const handleLogout = async () => {
    await authService.clearStoredUser();
    setUser(null);
    setAppState('auth');
  };

    // Render based on app state
    switch (appState) {
      case 'loading':
      return (
        <SafeAreaView style={[styles.container, styles.centerContent]}>
          <Text style={styles.loadingText}>Initializing Swap Health...</Text>
          <StatusBar style="light" />
        </SafeAreaView>
      );

    case 'welcome':
      return (
        <SafeAreaView style={styles.container}>
          <WelcomeScreen onNext={handleWelcomeComplete} />
          <StatusBar style="light" />
        </SafeAreaView>
      );

    case 'auth':
      return (
        <SafeAreaView style={styles.container}>
          <UniversalAuthScreen onAuthSuccess={handleAuthSuccess} />
          <StatusBar style="light" />
        </SafeAreaView>
      );

    case 'profile_setup':
      if (!user) {
        // Fallback if user is null
        setAppState('auth');
        return null;
      }

      return (
        <SafeAreaView style={styles.container}>
          <PatientMedicalProfile
            userData={user}
            onComplete={handleProfileSetupComplete}
            onSkip={handleSkipProfileSetup}
          />
          <StatusBar style="light" />
        </SafeAreaView>
      );

    case 'dashboard':
      if (!user) {
        // Fallback if user is null
        setAppState('auth');
        return null;
      }

      // Use the actual medical profile data if available, otherwise use defaults
      const medicalProfile = medicalProfileData || {
        userId: user.id,
        diseases: ['general_wellness'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isComplete: user.hasCompletedProfile || false
      };

      return (
        <SafeAreaView style={styles.container}>
          <ModernDashboard
            userData={user}
            medicalProfile={medicalProfile}
            onLogout={handleLogout}
          />
          <StatusBar style="dark" />
        </SafeAreaView>
      );

    case 'profile_view':
      if (!user) {
        setAppState('auth');
        return null;
      }

      return (
        <SafeAreaView style={styles.container}>
          <PatientMedicalProfile
            userData={user}
            existingProfileData={medicalProfileData}
            onComplete={(profileData) => {
              setMedicalProfileData(profileData);
              setAppState('dashboard');
            }}
            onBack={() => setAppState('dashboard')}
            isEditMode={true}
          />
          <StatusBar style="light" />
        </SafeAreaView>
      );

    default:
      return (
        <SafeAreaView style={[styles.container, styles.centerContent]}>
          <Text style={styles.loadingText}>Unknown app state</Text>
          <StatusBar style="light" />
        </SafeAreaView>
      );
    }
  };

  return renderApp();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});