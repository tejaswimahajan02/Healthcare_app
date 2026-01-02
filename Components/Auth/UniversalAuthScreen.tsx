import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import LoginScreen from './LoginScreen';
import RegisterScreen from './RegisterScreen';
import CustomDropdown from '../Common/CustomDropdown';

const { width, height } = Dimensions.get('window');

interface UniversalAuthScreenProps {
  onAuthSuccess: (userData: any) => void;
}

// Health Focus Areas (renamed from patientTypes)
const healthFocusAreas = [
  { label: 'General Health & Wellness', value: 'general_wellness' },
  { label: 'Chronic Disease Management', value: 'chronic_disease' },
  { label: 'Weight Management', value: 'weight_management' },
  { label: 'Fitness & Exercise', value: 'fitness_exercise' },
  { label: 'Mental Health Support', value: 'mental_health' },
  { label: 'Pregnancy & Maternal Health', value: 'pregnancy_maternal' },
  { label: 'Senior Health (65+)', value: 'senior_health' },
  { label: 'Pediatric Health (Child)', value: 'pediatric_health' },
  { label: 'Teen Health (13-18)', value: 'teen_health' },
  { label: 'Post-Surgery Recovery', value: 'post_surgery' },
  { label: 'Injury Rehabilitation', value: 'injury_rehab' },
  { label: 'Preventive Care', value: 'preventive_care' },
  { label: 'Nutrition & Diet', value: 'nutrition_diet' },
  { label: 'Sleep Disorders', value: 'sleep_disorders' },
  { label: 'Stress Management', value: 'stress_management' },
  { label: 'Addiction Recovery', value: 'addiction_recovery' },
  { label: 'Disability Support', value: 'disability_support' },
  { label: 'Rare Disease Support', value: 'rare_disease' },
  { label: 'Cancer Care Support', value: 'cancer_care' },
  { label: 'Heart Health', value: 'heart_health' },
  { label: 'Diabetes Management', value: 'diabetes_management' },
  { label: 'Respiratory Health', value: 'respiratory_health' },
  { label: 'Bone & Joint Health', value: 'bone_joint_health' },
  { label: 'Skin Health', value: 'skin_health' },
  { label: 'Other (Please specify)', value: 'other' }
];

const UniversalAuthScreen: React.FC<UniversalAuthScreenProps> = ({ onAuthSuccess }) => {
  const [currentScreen, setCurrentScreen] = useState<'selection' | 'login' | 'register'>('selection');
  const [selectedHealthFocus, setSelectedHealthFocus] = useState<string[]>([]);
  const [slideAnim] = useState(new Animated.Value(0));

  const animateTransition = (callback: () => void) => {
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      callback();
      slideAnim.setValue(0);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });
  };

  const handleContinueToLogin = () => {
    if (selectedHealthFocus.length === 0) {
      alert('Please select your health focus area');
      return;
    }
    animateTransition(() => setCurrentScreen('login'));
  };

  const handleBackToSelection = () => {
    animateTransition(() => setCurrentScreen('selection'));
  };

  const handleSwitchToRegister = () => {
    animateTransition(() => setCurrentScreen('register'));
  };

  const handleSwitchToLogin = () => {
    animateTransition(() => setCurrentScreen('login'));
  };

  if (currentScreen === 'login') {
    return (
      <LoginScreen
        healthFocus={selectedHealthFocus}
        onBack={handleBackToSelection}
        onSwitchToRegister={handleSwitchToRegister}
        onAuthSuccess={onAuthSuccess}
      />
    );
  }

  if (currentScreen === 'register') {
    return (
      <RegisterScreen
        healthFocus={selectedHealthFocus}
        onBack={handleBackToSelection}
        onSwitchToLogin={handleSwitchToLogin}
        onAuthSuccess={onAuthSuccess}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Elements */}
      <View style={styles.backgroundElements}>
        <View style={styles.backgroundCircle1} />
        <View style={styles.backgroundCircle2} />
      </View>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brandName}>swap</Text>
        <Text style={styles.tagline}>Your Health Journey Starts Here</Text>
      </View>

      {/* Health Focus Selection */}
      <Animated.View 
        style={[
          styles.selectionContainer,
          {
            transform: [{
              translateX: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -width],
              })
            }]
          }
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollContainer}>
          <Text style={styles.selectionTitle}>What brings you to Swap Health?</Text>
          
          <View style={styles.dropdownContainer}>
            <Text style={styles.dropdownLabel}>Select your health focus areas</Text>
            <CustomDropdown
              items={healthFocusAreas}
              selectedValues={selectedHealthFocus}
              onSelectionChange={setSelectedHealthFocus}
              placeholder="Choose one or more areas..."
              multiple={true}
              maxHeight={300}
            />
            <Text style={styles.helperText}>
              Select the areas that best describe your health goals and needs
            </Text>
          </View>

          {/* Continue Button */}
          {selectedHealthFocus.length > 0 && (
            <TouchableOpacity
              style={[
                styles.continueButton,
                { opacity: selectedHealthFocus.length > 0 ? 1 : 0.5 }
              ]}
              onPress={handleContinueToLogin}
              disabled={selectedHealthFocus.length === 0}
            >
              <Text style={styles.continueButtonText}>Continue to Login</Text>
              <FontAwesome5 name="arrow-right" size={16} color="#fff" style={styles.continueButtonIcon} />
            </TouchableOpacity>
          )}
        </ScrollView>
      </Animated.View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    paddingTop: Platform.OS === 'android' ? 0 : 0,
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundCircle1: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    top: -width * 0.3,
    left: -width * 0.2,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: 'rgba(240, 147, 251, 0.08)',
    bottom: -width * 0.2,
    right: -width * 0.15,
  },
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 40,
  },
  brandName: {
    fontSize: 32,
    fontWeight: '300',
    color: '#fff',
    letterSpacing: 4,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  selectionContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContainer: {
    flex: 1,
    paddingTop: 20,
  },
  selectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 32,
  },
  dropdownContainer: {
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  dropdownLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  helperText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 16,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#667eea',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 20,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginRight: 8,
  },
  continueButtonIcon: {
    marginLeft: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default UniversalAuthScreen;
