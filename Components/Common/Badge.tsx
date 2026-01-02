import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../../config/theme';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'neutral',
  size = 'md',
  style,
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'success':
        return {
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          color: colors.status.success,
        };
      case 'warning':
        return {
          backgroundColor: 'rgba(245, 158, 11, 0.15)',
          color: colors.status.warning,
        };
      case 'error':
        return {
          backgroundColor: 'rgba(239, 68, 68, 0.15)',
          color: colors.status.error,
        };
      case 'info':
        return {
          backgroundColor: 'rgba(59, 130, 246, 0.15)',
          color: colors.status.info,
        };
      default:
        return {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          color: colors.text.secondary,
        };
    }
  };

  const variantStyle = getVariantStyle();

  return (
    <View
      style={[
        styles.badge,
        styles[`badge_${size}`],
        { backgroundColor: variantStyle.backgroundColor },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          styles[`text_${size}`],
          { color: variantStyle.color },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  badge_sm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  badge_md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  badge_lg: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  text: {
    fontWeight: typography.weights.semibold,
  },
  text_sm: {
    fontSize: typography.sizes.xs,
  },
  text_md: {
    fontSize: typography.sizes.sm,
  },
  text_lg: {
    fontSize: typography.sizes.base,
  },
});
