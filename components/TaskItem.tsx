import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  useColorScheme,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Feather } from '@expo/vector-icons';
import { Task } from '../types';
import { Typography, BorderRadius, Spacing, Shadows } from '../constants/theme';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onPress: () => void;
}

export function TaskItem({ task, onToggle, onDelete, onPress }: TaskItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const swipeableRef = useRef<Swipeable>(null);

  const backgroundColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1C1C1E';
  const secondaryColor = isDark ? '#8E8E93' : '#666666';
  const borderColor = isDark ? '#38383A' : '#E5E5EA';

  const renderLeftActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [0, 80],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });

    return (
      <Pressable style={styles.leftAction} onPress={handleToggle}>
        <Animated.View style={[styles.actionContent, { transform: [{ scale }] }]}>
          <Feather
            name={task.isCompleted ? 'x-circle' : 'check-circle'}
            size={24}
            color="#FFFFFF"
          />
          <Text style={styles.actionText}>
            {task.isCompleted ? 'Undo' : 'Done'}
          </Text>
        </Animated.View>
      </Pressable>
    );
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <Pressable style={styles.rightAction} onPress={handleDelete}>
        <Animated.View style={[styles.actionContent, { transform: [{ scale }] }]}>
          <Feather name="trash-2" size={24} color="#FFFFFF" />
          <Text style={styles.actionText}>Delete</Text>
        </Animated.View>
      </Pressable>
    );
  };

  const handleToggle = () => {
    swipeableRef.current?.close();
    onToggle();
  };

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete();
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
    >
      <Pressable
        onPress={onPress}
        style={[
          styles.container,
          { backgroundColor, borderColor },
        ]}
      >
        <View style={styles.checkbox}>
          <Pressable onPress={handleToggle}>
            <Feather
              name={task.isCompleted ? 'check-square' : 'square'}
              size={22}
              color={task.isCompleted ? '#43A047' : secondaryColor}
            />
          </Pressable>
        </View>
        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              { color: textColor },
              task.isCompleted && styles.completed,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          {task.description ? (
            <Text
              style={[styles.description, { color: secondaryColor }]}
              numberOfLines={1}
            >
              {task.description}
            </Text>
          ) : null}
          <Text style={[styles.date, { color: secondaryColor }]}>
            {formatDate(task.createdAt)}
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={secondaryColor} />
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 64,
  },
  checkbox: {
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  title: {
    ...Typography.body,
    marginBottom: Spacing.xs,
  },
  completed: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  description: {
    ...Typography.bodySmall,
    marginBottom: Spacing.xs,
  },
  date: {
    ...Typography.caption,
  },
  leftAction: {
    backgroundColor: '#43A047',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.xl,
  },
  rightAction: {
    backgroundColor: '#E53935',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.xl,
  },
  actionContent: {
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
});
