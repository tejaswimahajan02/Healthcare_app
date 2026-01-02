import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, borderRadius, shadows } from '../../config/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  gradient?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  style, 
  elevated = false,
  gradient = false 
}) => {
  return (
    <View 
      style={[
        styles.card,
        elevated && styles.elevated,
        gradient && styles.gradient,
        style
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  elevated: {
    backgroundColor: colors.background.elevated,
    ...shadows.lg,
  },
  gradient: {
    borderColor: colors.border.accent,
    ...shadows.emerald,
  },
});
