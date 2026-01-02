import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { colors, typography, borderRadius, shadows, spacing } from '../../config/theme';
import { StatCard } from '../Common/StatCard';
import { ChartCard } from '../Common/ChartCard';
import { ActionButton } from '../Common/ActionButton';
import { ProgressRing } from '../Common/ProgressRing';
import ExerciseTracker from '../Exercise/ExerciseTracker';
import HealthChatbot from '../Chatbot/HealthChatbot';
import UserProfile from '../Profile/UserProfile';
import PatientMedicalProfile from '../Profile/PatientMedicalProfile';

// Define workout data interface
interface WorkoutData {
  calories?: number;
  exerciseType?: string;
  duration?: number;
  reps?: number;
  accuracy?: number;
  timestamp?: string;
  [key: string]: any;
}

interface ModernDashboardProps {
  userData: any;
  medicalProfile: any;
  onLogout: () => void;
}

const ModernDashboard: React.FC<ModernDashboardProps> = ({
  userData,
  medicalProfile,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [todayStats, setTodayStats] = useState<{
    steps: number;
    caloriesBurned: number;
    exercises: WorkoutData[];
    activeMinutes: number;
    heartRate: number;
  }>({
    steps: 0,
    caloriesBurned: 0,
    exercises: [],
    activeMinutes: 0,
    heartRate: 72,
  });
  
  const [weeklyData, setWeeklyData] = useState([
    { label: 'Mon', value: 0, color: colors.primary.emerald },
    { label: 'Tue', value: 0, color: colors.primary.emerald },
    { label: 'Wed', value: 0, color: colors.primary.emerald },
    { label: 'Thu', value: 0, color: colors.primary.emerald },
    { label: 'Fri', value: 0, color: colors.primary.emerald },
    { label: 'Sat', value: 0, color: colors.primary.emerald },
    { label: 'Sun', value: 0, color: colors.primary.teal },
  ]);

  // Calculate dynamic health metrics
  const calculateHealthScore = () => {
    const exerciseScore = Math.min(100, (todayStats.exercises.length / 3) * 100);
    const activityScore = Math.min(100, (todayStats.activeMinutes / 60) * 100);
    const recoveryScore = Math.min(100, ((todayStats.steps / 10000) * 100 + (todayStats.caloriesBurned / 500) * 100) / 2);
    
    return {
      overall: Math.round((exerciseScore + activityScore + recoveryScore) / 3),
      exercise: Math.round(exerciseScore),
      activity: Math.round(activityScore),
      recovery: Math.round(recoveryScore),
    };
  };

  const healthMetrics = calculateHealthScore();

  // Animation values
  const glowAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    // Pulsing glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const renderDashboardContent = () => (
    <ScrollView
      style={styles.content}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Enhanced Glassmorphic Health Score Section */}
      <View style={styles.section}>
        <Animated.View style={[
          styles.scoreCard,
          {
            shadowOpacity: glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 0.6],
            }),
          }
        ]}>
          {/* Gradient overlay */}
          <View style={styles.gradientOverlay} />
          
          <View style={styles.scoreHeader}>
            <View>
              <Text style={styles.scoreTitle}>Health Score</Text>
              <Text style={styles.scoreSubtitle}>Real-time wellness tracking</Text>
            </View>
            <TouchableOpacity style={styles.infoButton}>
              <FontAwesome5 name="info-circle" size={20} color="rgba(16, 185, 129, 0.8)" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.scoreContent}>
            {/* Enhanced Progress Ring */}
            <View style={styles.progressContainer}>
              <View style={styles.progressGlow}>
                <ProgressRing
                  progress={healthMetrics.overall}
                  size={140}
                  strokeWidth={12}
                  color={colors.primary.emerald}
                  value={`${healthMetrics.overall}%`}
                  label="Score"
                />
              </View>
            </View>
            
            {/* Enhanced Metrics Breakdown */}
            <View style={styles.scoreBreakdown}>
              <View style={styles.metricItem}>
                <View style={styles.metricHeader}>
                  <View style={[styles.metricDot, { backgroundColor: colors.primary.emerald }]} />
                  <Text style={styles.metricLabel}>Exercise</Text>
                </View>
                <View style={styles.metricValueContainer}>
                  <Text style={styles.metricValue}>{healthMetrics.exercise}%</Text>
                  <View style={styles.metricBar}>
                    <View style={[styles.metricBarFill, { 
                      width: `${healthMetrics.exercise}%`,
                      backgroundColor: colors.primary.emerald 
                    }]} />
                  </View>
                </View>
              </View>
              
              <View style={styles.metricItem}>
                <View style={styles.metricHeader}>
                  <View style={[styles.metricDot, { backgroundColor: colors.primary.teal }]} />
                  <Text style={styles.metricLabel}>Activity</Text>
                </View>
                <View style={styles.metricValueContainer}>
                  <Text style={styles.metricValue}>{healthMetrics.activity}%</Text>
                  <View style={styles.metricBar}>
                    <View style={[styles.metricBarFill, { 
                      width: `${healthMetrics.activity}%`,
                      backgroundColor: colors.primary.teal 
                    }]} />
                  </View>
                </View>
              </View>
              
              <View style={styles.metricItem}>
                <View style={styles.metricHeader}>
                  <View style={[styles.metricDot, { backgroundColor: colors.primary.mint }]} />
                  <Text style={styles.metricLabel}>Recovery</Text>
                </View>
                <View style={styles.metricValueContainer}>
                  <Text style={styles.metricValue}>{healthMetrics.recovery}%</Text>
                  <View style={styles.metricBar}>
                    <View style={[styles.metricBarFill, { 
                      width: `${healthMetrics.recovery}%`,
                      backgroundColor: colors.primary.mint 
                    }]} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Quick Stats Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Activity</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <StatCard
              icon="walking"
              iconColor={colors.primary.emerald}
              iconBg="rgba(16, 185, 129, 0.15)"
              label="Steps"
              value={todayStats.steps.toLocaleString()}
              change="+12%"
              changePositive={true}
              progress={Math.min(100, (todayStats.steps / 10000) * 100)}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              icon="fire"
              iconColor={colors.gradients.warm[1]}
              iconBg="rgba(249, 115, 22, 0.15)"
              label="Calories"
              value={todayStats.caloriesBurned}
              change="+8%"
              changePositive={true}
              progress={Math.min(100, (todayStats.caloriesBurned / 500) * 100)}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              icon="clock"
              iconColor={colors.primary.teal}
              iconBg="rgba(20, 184, 166, 0.15)"
              label="Active Minutes"
              value={todayStats.activeMinutes}
              progress={Math.min(100, (todayStats.activeMinutes / 60) * 100)}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              icon="heartbeat"
              iconColor="#ef4444"
              iconBg="rgba(239, 68, 68, 0.15)"
              label="Heart Rate"
              value={`${todayStats.heartRate} bpm`}
            />
          </View>
        </View>
      </View>

      {/* Weekly Activity Chart */}
      <View style={styles.section}>
        <ChartCard
          title="Weekly Calories"
          subtitle="Last 7 days"
          data={weeklyData}
          type="bar"
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <ActionButton
            title="Start Workout"
            icon="dumbbell"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => setActiveTab('exercise')}
          />
          <View style={styles.actionRow}>
            <View style={styles.actionHalf}>
              <ActionButton
                title="AI Coach"
                icon="robot"
                variant="outline"
                size="md"
                fullWidth
                onPress={() => setActiveTab('chatbot')}
              />
            </View>
            <View style={styles.actionHalf}>
              <ActionButton
                title="Analytics"
                icon="chart-line"
                variant="ghost"
                size="md"
                fullWidth
                onPress={() => setActiveTab('monitor')}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.activityList}>
          {[
            { type: 'Squats', time: '2h ago', reps: 30, accuracy: 92 },
            { type: 'Push-ups', time: 'Yesterday', reps: 25, accuracy: 88 },
          ].map((activity, index) => (
            <View key={index} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <FontAwesome5 name="dumbbell" size={16} color={colors.primary.emerald} />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{activity.type}</Text>
                <Text style={styles.activityTime}>{activity.time} • {activity.reps} reps</Text>
              </View>
              <View style={styles.activityAccuracy}>
                <Text style={styles.accuracyValue}>{activity.accuracy}%</Text>
                <Text style={styles.accuracyLabel}>accuracy</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderMonitorContent = () => {
    const totalCalories = weeklyData.reduce((sum, day) => sum + day.value, 0);
    const totalWorkouts = todayStats.exercises.length;
    const avgAccuracy = todayStats.exercises.length > 0
      ? Math.round(todayStats.exercises.reduce((sum, ex) => sum + (ex.accuracy || 0), 0) / todayStats.exercises.length)
      : 0;

    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.monitorContainer}>
          <Text style={styles.pageTitle}>Analytics</Text>
          
          {/* Real-time Stats Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>This Week's Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="fire" size={24} color={colors.gradients.warm[1]} />
                <Text style={styles.summaryValue}>{totalCalories}</Text>
                <Text style={styles.summaryLabel}>Total Calories</Text>
              </View>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="dumbbell" size={24} color={colors.primary.emerald} />
                <Text style={styles.summaryValue}>{totalWorkouts}</Text>
                <Text style={styles.summaryLabel}>Workouts</Text>
              </View>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="chart-line" size={24} color={colors.primary.teal} />
                <Text style={styles.summaryValue}>{avgAccuracy}%</Text>
                <Text style={styles.summaryLabel}>Avg Accuracy</Text>
              </View>
            </View>
          </View>
          
          <ChartCard
            title="Weekly Calories"
            subtitle="Your progress this week"
            data={weeklyData}
            type="bar"
          />
          
          <View style={styles.metricsGrid}>
            <StatCard
              icon="trophy"
              iconColor={colors.gradients.warm[0]}
              label="Total Workouts"
              value={totalWorkouts.toString()}
              change={totalWorkouts > 0 ? `+${totalWorkouts} this week` : 'Start working out!'}
              changePositive={totalWorkouts > 0}
            />
            <StatCard
              icon="fire-alt"
              iconColor={colors.gradients.warm[1]}
              label="Total Calories"
              value={totalCalories > 0 ? `${(totalCalories / 1000).toFixed(1)}k` : '0'}
              change={totalCalories > 0 ? `+${totalCalories} this week` : 'No activity yet'}
              changePositive={totalCalories > 0}
            />
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderExerciseContent = () => (
    <ExerciseTracker
      userId={userData.id}
      medicalProfile={medicalProfile}
      onWorkoutComplete={(workoutData: WorkoutData) => {
        const newCalories = workoutData.calories || 0;
        const newDuration = workoutData.duration || 0;
        
        // Update today's stats
        setTodayStats(prev => ({
          ...prev,
          caloriesBurned: prev.caloriesBurned + newCalories,
          exercises: [...prev.exercises, workoutData],
          activeMinutes: prev.activeMinutes + newDuration,
          steps: prev.steps + Math.round(newDuration * 100), // Estimate steps
        }));

        // Update weekly data (add to today)
        const today = new Date().getDay();
        const dayIndex = today === 0 ? 6 : today - 1; // Convert to Mon-Sun format
        
        setWeeklyData(prev => prev.map((day, index) => 
          index === dayIndex 
            ? { ...day, value: day.value + newCalories }
            : day
        ));
        
        setActiveTab('dashboard');
      }}
    />
  );

  const renderChatbotContent = () => (
    <HealthChatbot userData={userData} medicalProfile={medicalProfile} />
  );

  const renderProfileContent = () => (
    <UserProfile
      userData={userData}
      medicalProfile={medicalProfile}
      onLogout={onLogout}
      onBack={() => setActiveTab('dashboard')}
      onEditProfile={() => setActiveTab('edit_profile')}
    />
  );

  const renderEditProfileContent = () => (
    <PatientMedicalProfile
      userData={userData}
      existingProfileData={medicalProfile}
      onComplete={(profileData) => {
        console.log('Profile updated:', profileData);
        setActiveTab('profile');
      }}
      onBack={() => setActiveTab('profile')}
      isEditMode={true}
    />
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'monitor':
        return renderMonitorContent();
      case 'exercise':
        return renderExerciseContent();
      case 'chatbot':
        return renderChatbotContent();
      case 'profile':
        return renderProfileContent();
      case 'edit_profile':
        return renderEditProfileContent();
      default:
        return renderDashboardContent();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header - Only show on dashboard, monitor, and chatbot tabs */}
      {(activeTab === 'dashboard' || activeTab === 'monitor' || activeTab === 'chatbot') && (
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{userData.firstName?.charAt(0) || 'U'}</Text>
              </View>
              <View>
                <Text style={styles.greeting}>{getGreeting()}</Text>
                <Text style={styles.userName}>{userData.firstName}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.settingsButton} onPress={() => setActiveTab('profile')}>
              <FontAwesome5 name="user-circle" size={20} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Content */}
      <View style={styles.contentWrapper}>
        {renderContent()}
      </View>

      {/* Bottom Navigation - Hide on profile and edit_profile */}
      {activeTab !== 'profile' && activeTab !== 'edit_profile' && (
        <View style={styles.bottomNav}>
        {[
          { key: 'dashboard', icon: 'home', label: 'Home' },
          { key: 'monitor', icon: 'chart-line', label: 'Analytics' },
          { key: 'exercise', icon: 'dumbbell', label: 'Workout' },
          { key: 'chatbot', icon: 'robot', label: 'AI Coach' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.navItem, activeTab === tab.key && styles.activeNavItem]}
            onPress={() => setActiveTab(tab.key)}
          >
            <FontAwesome5
              name={tab.icon}
              size={20}
              color={activeTab === tab.key ? colors.primary.emerald : colors.text.muted}
            />
            <Text
              style={[
                styles.navText,
                activeTab === tab.key && styles.activeNavText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: colors.background.primary,
    zIndex: 10,
  },
  contentWrapper: {
    flex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary.emerald,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#fff',
  },
  greeting: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: 2,
  },
  userName: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing['2xl'],
  },
  section: {
    marginBottom: spacing['2xl'],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  seeAll: {
    fontSize: typography.sizes.sm,
    color: colors.primary.emerald,
    fontWeight: typography.weights.semibold,
  },
  pageTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xl,
  },
  scoreCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 28,
    padding: spacing['2xl'],
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    // shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  gradientOverlay: {
    position: 'absolute',
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing['2xl'],
    zIndex: 1,
  },
  scoreTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  scoreSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.65)',
    fontWeight: '500',
  },
  infoButton: {
    padding: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: 12,
  },
  scoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  progressContainer: {
    position: 'relative',
  },
  progressGlow: {
    // shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  scoreBreakdown: {
    flex: 1,
    marginLeft: spacing['2xl'],
    gap: spacing.lg,
  },
  metricItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  metricDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.sm,
    // shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.3,
  },
  metricValueContainer: {
    gap: spacing.xs,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  metricBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  metricBarFill: {
    height: '100%',
    borderRadius: 3,
    // shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  scoreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  scoreDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  scoreItemLabel: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  scoreItemValue: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
  },
  statItem: {
    width: '50%',
    padding: spacing.xs,
  },
  actionsGrid: {
    gap: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionHalf: {
    flex: 1,
  },
  activityList: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
    overflow: 'hidden',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  activityTime: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  activityAccuracy: {
    alignItems: 'flex-end',
  },
  accuracyValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primary.emerald,
  },
  accuracyLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
  },
  monitorContainer: {
    padding: spacing.xl,
  },
  summaryCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 24,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  summaryTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  summaryValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  summaryLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    ...shadows.lg,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  activeNavItem: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  navText: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
    marginTop: spacing.xs,
    fontWeight: typography.weights.medium,
  },
  activeNavText: {
    color: colors.primary.emerald,
    fontWeight: typography.weights.semibold,
  },
});

export default ModernDashboard;
