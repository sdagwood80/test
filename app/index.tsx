import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTasks } from '../hooks/useTasks';
import { QuadrantCard } from '../components/QuadrantCard';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { TaskFormModal } from '../components/TaskFormModal';
import { getAllQuadrants, getQuadrantByKey } from '../constants/quadrants';
import { Typography, Spacing, BorderRadius, Colors } from '../constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;

  const {
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    getTaskCountByQuadrant,
    searchQuery,
    setSearchQuery,
    searchResults,
    clearSearch,
  } = useTasks();

  const [showSearch, setShowSearch] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const quadrants = getAllQuadrants();

  const handleQuadrantPress = useCallback(
    (quadrantKey: string) => {
      router.push(`/quadrant/${quadrantKey}`);
    },
    [router]
  );

  const handleSearchToggle = () => {
    if (showSearch) {
      clearSearch();
    }
    setShowSearch(!showSearch);
  };

  const displayTasks = searchQuery.trim() ? searchResults || [] : tasks;

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E88E5" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Eisenhower</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total
          </Text>
        </View>
        <Pressable
          onPress={handleSearchToggle}
          style={[styles.iconButton, { backgroundColor: colors.surface }]}
        >
          <Feather
            name={showSearch ? 'x' : 'search'}
            size={22}
            color={colors.text}
          />
        </Pressable>
      </View>

      {showSearch && (
        <View style={styles.searchContainer}>
          <View style={[styles.searchInputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Feather name="search" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search tasks..."
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={clearSearch}>
                <Feather name="x-circle" size={20} color={colors.textSecondary} />
              </Pressable>
            )}
          </View>
        </View>
      )}

      {searchQuery.trim() && searchResults !== null ? (
        <ScrollView
          style={styles.searchResults}
          contentContainerStyle={styles.searchResultsContent}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Search Results ({searchResults.length})
          </Text>
          {searchResults.length === 0 ? (
            <View style={styles.emptySearch}>
              <Feather name="search" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No tasks found for "{searchQuery}"
              </Text>
            </View>
          ) : (
            searchResults.map((task) => {
              const quadrant = getQuadrantByKey(task.quadrant);
              return (
                <Pressable
                  key={task.id}
                  style={[styles.searchResultItem, { backgroundColor: colors.surface }]}
                  onPress={() => handleQuadrantPress(task.quadrant)}
                >
                  <View
                    style={[
                      styles.quadrantIndicator,
                      { backgroundColor: quadrant?.color || '#1E88E5' },
                    ]}
                  />
                  <View style={styles.searchResultContent}>
                    <Text
                      style={[
                        styles.searchResultTitle,
                        { color: colors.text },
                        task.isCompleted && styles.completed,
                      ]}
                      numberOfLines={1}
                    >
                      {task.title}
                    </Text>
                    <Text style={[styles.searchResultQuadrant, { color: colors.textSecondary }]}>
                      {quadrant?.label}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </Pressable>
              );
            })
          )}
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.gridContainer}
          contentContainerStyle={styles.gridContent}
        >
          <View style={styles.grid}>
            {quadrants.map((quadrant) => (
              <QuadrantCard
                key={quadrant.key}
                quadrant={quadrant}
                count={getTaskCountByQuadrant(quadrant.key)}
                onPress={() => handleQuadrantPress(quadrant.key)}
              />
            ))}
          </View>

          {tasks.length === 0 && (
            <View style={styles.emptyState}>
              <Feather name="inbox" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No tasks yet
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Tap the + button to add your first task
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      <FloatingActionButton onPress={() => setModalVisible(true)} />

      <TaskFormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={addTask}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    ...Typography.h1,
  },
  subtitle: {
    ...Typography.bodySmall,
    marginTop: Spacing.xs,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    height: '100%',
  },
  searchResults: {
    flex: 1,
  },
  searchResultsContent: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
  },
  emptySearch: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  emptyText: {
    ...Typography.body,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  quadrantIndicator: {
    width: 4,
    height: 36,
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultTitle: {
    ...Typography.body,
    marginBottom: Spacing.xs,
  },
  searchResultQuadrant: {
    ...Typography.caption,
  },
  completed: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  gridContainer: {
    flex: 1,
  },
  gridContent: {
    padding: Spacing.sm,
    paddingBottom: 100,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 2,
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
});
