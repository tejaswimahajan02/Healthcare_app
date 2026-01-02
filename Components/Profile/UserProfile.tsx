import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { colors, typography, borderRadius, shadows, spacing } from '../../config/theme';

interface UserProfileProps {
  userData: any;
  medicalProfile: any;
  onLogout: () => void;
  onBack: () => void;
  onEditProfile: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({
  userData,
  medicalProfile,
  onLogout,
  onBack,
  onEditProfile,
}) => {
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <FontAwesome5 name="arrow-left" size={20} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userData.firstName?.charAt(0)}{userData.lastName?.charAt(0)}
              </Text>
            </View>
            <View style={styles.statusBadge}>
              <FontAwesome5 name="check" size={12} color="#fff" />
            </View>
          </View>
          
          <Text style={styles.userName}>
            {userData.firstName} {userData.lastName}
          </Text>
          <Text style={styles.userEmail}>{userData.email}</Text>
          
          {userData.healthFocus && userData.healthFocus.length > 0 && (
            <View style={styles.tagsContainer}>
              {userData.healthFocus.map((focus: string, index: number) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{focus}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <FontAwesome5 name="envelope" size={16} color={colors.primary.emerald} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{userData.email}</Text>
              </View>
            </View>

            {userData.phoneNumber && (
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <FontAwesome5 name="phone" size={16} color={colors.primary.emerald} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>{userData.phoneNumber}</Text>
                </View>
              </View>
            )}

            {userData.dateOfBirth && (
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <FontAwesome5 name="birthday-cake" size={16} color={colors.primary.emerald} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Date of Birth</Text>
                  <Text style={styles.infoValue}>{userData.dateOfBirth}</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Health Profile */}
        {medicalProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Health Profile</Text>
            
            <View style={styles.infoCard}>
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <FontAwesome5 name="heartbeat" size={16} color={colors.primary.teal} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Profile Status</Text>
                  <Text style={styles.infoValue}>
                    {medicalProfile.isComplete ? 'Complete' : 'Incomplete'}
                  </Text>
                </View>
              </View>

              {medicalProfile.diseases && medicalProfile.diseases.length > 0 && (
                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <FontAwesome5 name="notes-medical" size={16} color={colors.primary.teal} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Health Conditions</Text>
                    <Text style={styles.infoValue}>
                      {medicalProfile.diseases.join(', ')}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={onEditProfile}>
            <View style={styles.actionIcon}>
              <FontAwesome5 name="edit" size={18} color={colors.primary.emerald} />
            </View>
            <Text style={styles.actionText}>Edit Profile</Text>
            <FontAwesome5 name="chevron-right" size={16} color={colors.text.tertiary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <FontAwesome5 name="bell" size={18} color={colors.primary.emerald} />
            </View>
            <Text style={styles.actionText}>Notifications</Text>
            <FontAwesome5 name="chevron-right" size={16} color={colors.text.tertiary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <FontAwesome5 name="shield-alt" size={18} color={colors.primary.emerald} />
            </View>
            <Text style={styles.actionText}>Privacy & Security</Text>
            <FontAwesome5 name="chevron-right" size={16} color={colors.text.tertiary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <FontAwesome5 name="question-circle" size={18} color={colors.primary.emerald} />
            </View>
            <Text style={styles.actionText}>Help & Support</Text>
            <FontAwesome5 name="chevron-right" size={16} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <FontAwesome5 name="sign-out-alt" size={18} color="#ef4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>SwapHealth v1.0.0</Text>
          <Text style={styles.appInfoText}>© 2025 All rights reserved</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  profileCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: borderRadius['2xl'],
    padding: spacing['2xl'],
    alignItems: 'center',
    marginBottom: spacing['2xl'],
    borderWidth: 1,
    // borderColor: 'rgba(16, 185, 129, 0.25)',
    // ...shadows.emerald,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary.emerald,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: typography.weights.bold,
    color: '#fff',
  },
  statusBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.status.success,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.background.primary,
  },
  userName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: typography.sizes.base,
    color: colors.text.tertiary,
    marginBottom: spacing.lg,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  tag: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  tagText: {
    fontSize: typography.sizes.xs,
    color: colors.primary.emerald,
    fontWeight: typography.weights.semibold,
  },
  section: {
    marginBottom: spacing['2xl'],
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  infoCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.lg,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    fontWeight: typography.weights.medium,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  actionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    fontWeight: typography.weights.medium,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    gap: spacing.md,
  },
  logoutText: {
    fontSize: typography.sizes.base,
    color: '#ef4444',
    fontWeight: typography.weights.semibold,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  appInfoText: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
    marginBottom: 4,
  },
});

export default UserProfile;
