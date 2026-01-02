import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, borderRadius, shadows } from '../../config/theme';

interface GradientCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: 'primary' | 'success' | 'info' | 'warm' | 'cool';
}

export const GradientCard: React.FC<GradientCardProps> = ({
  children,
  style,
  gradient = 'primary',
}) => {
  const getGradientColors = () => {
    switch (gradient) {
      case 'primary':
        return { start: colors.primary.emerald, end: colors.primary.teal };
      case 'success':
        return { start: colors.primary.emerald, end: colors.primary.mint };
      case 'info':
        return { start: colors.primary.teal, end: '#06b6d4' };
      case 'warm':
        return { start: '#f59e0b', end: '#f97316' };
      case 'cool':
        return { start: '#3b82f6', end: '#8b5cf6' };
      default:
        return { start: colors.primary.emerald, end: colors.primary.teal };
    }
  };

  const gradientColors = getGradientColors();

  return (
    <View style={[styles.container, style]}>
      {/* Simulated gradient using overlapping views */}
      <View
        style={[
          styles.gradientLayer,
          { backgroundColor: gradientColors.start },
        ]}
      />
      <View
        style={[
          styles.gradientLayer,
          styles.gradientOverlay,
          { backgroundColor: gradientColors.end },
        ]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.emerald,
  },
  gradientLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradientOverlay: {
    opacity: 0.6,
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});
