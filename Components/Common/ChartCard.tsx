import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { colors, typography, borderRadius, shadows, spacing } from '../../config/theme';

const { width } = Dimensions.get('window');

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  data: DataPoint[];
  type?: 'bar' | 'line';
  maxValue?: number;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  data,
  type = 'bar',
  maxValue,
}) => {
  const max = maxValue || Math.max(...data.map(d => d.value));
  const chartWidth = width - 80;
  const barWidth = (chartWidth - (data.length - 1) * 8) / data.length;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>

      <View style={styles.chartContainer}>
        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          <Text style={styles.axisLabel}>{max}</Text>
          <Text style={styles.axisLabel}>{Math.round(max / 2)}</Text>
          <Text style={styles.axisLabel}>0</Text>
        </View>

        {/* Chart */}
        <View style={styles.chart}>
          {type === 'bar' && (
            <View style={styles.barChart}>
              {data.map((point, index) => {
                const height = (point.value / max) * 120;
                return (
                  <View key={index} style={styles.barContainer}>
                    <View style={styles.barWrapper}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height,
                            width: barWidth,
                            backgroundColor: point.color || colors.primary.emerald,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel} numberOfLines={1}>
                      {point.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {type === 'line' && (
            <View style={styles.lineChart}>
              {data.map((point, index) => {
                const height = (point.value / max) * 120;
                const isLast = index === data.length - 1;
                return (
                  <View key={index} style={styles.linePointContainer}>
                    <View style={styles.lineWrapper}>
                      <View
                        style={[
                          styles.linePoint,
                          {
                            bottom: height,
                            backgroundColor: point.color || colors.primary.teal,
                          },
                        ]}
                      />
                      {!isLast && (
                        <View
                          style={[
                            styles.lineSegment,
                            {
                              bottom: height,
                              backgroundColor: point.color || colors.primary.teal,
                            },
                          ]}
                        />
                      )}
                    </View>
                    <Text style={styles.lineLabel} numberOfLines={1}>
                      {point.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {data.slice(0, 3).map((point, index) => (
          <View key={index} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: point.color || colors.primary.emerald },
              ]}
            />
            <Text style={styles.legendText}>
              {point.label}: {point.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    // borderColor: colors.border.accent,
    // ...shadows.emerald,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  chartContainer: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  yAxis: {
    width: 30,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 8,
    height: 140,
  },
  axisLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
  },
  chart: {
    flex: 1,
    height: 140,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  barWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
  },
  bar: {
    borderTopLeftRadius: borderRadius.sm,
    borderTopRightRadius: borderRadius.sm,
    minHeight: 4,
  },
  barLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  lineChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
    position: 'relative',
  },
  linePointContainer: {
    flex: 1,
    alignItems: 'center',
  },
  lineWrapper: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  linePoint: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
    left: '50%',
    marginLeft: -5,
  },
  lineSegment: {
    height: 2,
    position: 'absolute',
    left: '50%',
    right: -50,
  },
  lineLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
});
