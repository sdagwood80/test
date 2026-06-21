import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useColorScheme,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { QuadrantConfig } from '../types';
import {
  Typography,
  BorderRadius,
  Shadows,
  Spacing,
  QuadrantColors,
  QuadrantColorsLight,
} from '../constants/theme';

interface QuadrantCardProps {
  quadrant: QuadrantConfig;
  count: number;
  onPress: () => void;
}

export function QuadrantCard({ quadrant, count, onPress }: QuadrantCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const bgColor = isDark ? QuadrantColorsLight[quadrant.key] : QuadrantColorsLight[quadrant.key];
  const cardBg = isDark ? quadrant.color + '20' : bgColor;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: cardBg, borderColor: quadrant.color },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: quadrant.color }]}>
        <Feather name={quadrant.icon as 'alert-circle' | 'calendar' | 'users' | 'trash-2'} size={24} color="#FFFFFF" />
      </View>
      <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1C1C1E' }]}>
        {quadrant.label}
      </Text>
      <Text style={[styles.subtitle, { color: isDark ? '#8E8E93' : '#666666' }]}>
        {quadrant.subtitle}
      </Text>
      <View style={styles.countContainer}>
        <Text style={[styles.count, { color: quadrant.color }]}>{count}</Text>
        <Text style={[styles.countLabel, { color: isDark ? '#8E8E93' : '#666666' }]}>
          {count === 1 ? 'task' : 'tasks'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 140,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    margin: Spacing.sm,
    borderWidth: 1,
    ...Shadows.md,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.caption,
    marginBottom: Spacing.sm,
  },
  countContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 'auto',
  },
  count: {
    ...Typography.h2,
    marginRight: Spacing.xs,
  },
  countLabel: {
    ...Typography.bodySmall,
  },
});
