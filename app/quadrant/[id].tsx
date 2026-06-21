import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  useColorScheme,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTasks } from '../../hooks/useTasks';
import { TaskItem } from '../../components/TaskItem';
import { FloatingActionButton } from '../../components/FloatingActionButton';
import { TaskFormModal } from '../../components/TaskFormModal';
import { getQuadrantByKey } from '../../constants/quadrants';
import { Quadrant, Task, CreateTaskInput, UpdateTaskInput } from '../../types';
import { Typography, Spacing, BorderRadius, Colors } from '../../constants/theme';

export default function QuadrantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;

  const quadrant = useMemo(() => getQuadrantByKey(id as Quadrant), [id]);

  const {
    getTasksByQuadrant,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
  } = useTasks();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const tasks = useMemo(
    () => (id ? getTasksByQuadrant(id as Quadrant) : []),
    [id, getTasksByQuadrant]
  );

  const handleBack = () => {
    router.back();
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setModalVisible(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setModalVisible(true);
  };

  const handleToggleComplete = useCallback(
    (taskId: string) => {
      toggleComplete(taskId);
    },
    [toggleComplete]
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      Alert.alert(
        'Delete Task',
        'Are you sure you want to delete this task?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => deleteTask(taskId),
          },
        ]
      );
    },
    [deleteTask]
  );

  const handleSaveTask = (input: CreateTaskInput) => {
    addTask(input);
  };

  const handleUpdateTask = (taskId: string, input: UpdateTaskInput) => {
    updateTask(taskId, input);
  };

  if (!quadrant) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.text }]}>
            Quadrant not found
          </Text>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Text style={[styles.backButtonText, { color: '#1E88E5' }]}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const renderTask = ({ item }: { item: Task }) => (
    <TaskItem
      task={item}
      onToggle={() => handleToggleComplete(item.id)}
      onDelete={() => handleDeleteTask(item.id)}
      onPress={() => handleEditTask(item)}
    />
  );

  const ListEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Feather name="inbox" size={64} color={colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No tasks here
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Tap + to add a task to {quadrant.label}
      </Text>
    </View>
  );

  const ListHeaderComponent = () => (
    <View style={[styles.quadrantHeader, { backgroundColor: quadrant.color + '15' }]}>
      <View style={[styles.quadrantIcon, { backgroundColor: quadrant.color }]}>
        <Feather name={quadrant.icon as 'alert-circle' | 'calendar' | 'users' | 'trash-2'} size={24} color="#FFFFFF" />
      </View>
      <View style={styles.quadrantInfo}>
        <Text style={[styles.quadrantTitle, { color: colors.text }]}>
          {quadrant.label}
        </Text>
        <Text style={[styles.quadrantSubtitle, { color: colors.textSecondary }]}>
          {quadrant.subtitle}
        </Text>
      </View>
      <View style={styles.taskCount}>
        <Text style={[styles.countNumber, { color: quadrant.color }]}>{tasks.length}</Text>
        <Text style={[styles.countLabel, { color: colors.textSecondary }]}>
          {tasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            {quadrant.label}
          </Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={ListEmptyComponent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <FloatingActionButton
        onPress={handleAddTask}
        color={quadrant.color}
      />

      <TaskFormModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onUpdate={handleUpdateTask}
        initialQuadrant={id as Quadrant}
        editingTask={editingTask}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128, 128, 128, 0.3)',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    ...Typography.body,
    fontWeight: '600',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h3,
  },
  headerRight: {
    width: 44,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  quadrantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    margin: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  quadrantIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quadrantInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  quadrantTitle: {
    ...Typography.h2,
  },
  quadrantSubtitle: {
    ...Typography.bodySmall,
    marginTop: Spacing.xs,
  },
  taskCount: {
    alignItems: 'flex-end',
  },
  countNumber: {
    ...Typography.h1,
  },
  countLabel: {
    ...Typography.caption,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    gap: Spacing.md,
  },
  emptyTitle: {
    ...Typography.h2,
    marginTop: Spacing.lg,
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  errorText: {
    ...Typography.h2,
  },
});
