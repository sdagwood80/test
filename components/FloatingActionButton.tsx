import React, { useRef } from 'react';
import { Pressable, StyleSheet, useColorScheme } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Shadows, BorderRadius, Spacing } from '../constants/theme';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: keyof typeof FeatherIcons;
  color?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const FeatherIcons = {
  plus: 'plus',
  edit: 'edit-3',
} as const;

export function FloatingActionButton({
  onPress,
  icon = 'plus',
  color,
}: FloatingActionButtonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const scale = useSharedValue(1);
  const lastTap = useRef(0);

  const defaultColor = '#1E88E5';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handlePress = () => {
    const now = Date.now();
    if (now - lastTap.current < 500) return;
    lastTap.current = now;
    onPress();
  };

  return (
    <AnimatedPressable
      style={[
        styles.container,
        { backgroundColor: color || defaultColor },
        animatedStyle,
      ]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Feather name={icon} size={28} color="#FFFFFF" />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.lg,
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.lg,
  },
});
