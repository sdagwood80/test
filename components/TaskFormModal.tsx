import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  ScrollView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Task, Quadrant, CreateTaskInput, UpdateTaskInput } from '../types';
import { QUADRANTS } from '../constants/quadrants';
import { Typography, BorderRadius, Spacing, Shadows, QuadrantColors } from '../constants/theme';

interface TaskFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (input: CreateTaskInput) => void;
  onUpdate?: (id: string, input: UpdateTaskInput) => void;
  initialQuadrant?: Quadrant;
  editingTask?: Task | null;
}

export function TaskFormModal({
  visible,
  onClose,
  onSave,
  onUpdate,
  initialQuadrant,
  editingTask,
}: TaskFormModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const inputRef = useRef<TextInput>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedQuadrant, setSelectedQuadrant] = useState<Quadrant>(
    initialQuadrant || 'urgent-important'
  );

  useEffect(() => {
    if (visible) {
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description);
        setSelectedQuadrant(editingTask.quadrant);
      } else {
        setTitle('');
        setDescription('');
        setSelectedQuadrant(initialQuadrant || 'urgent-important');
      }
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [visible, editingTask, initialQuadrant]);

  const handleSave = () => {
    if (!title.trim()) return;

    if (editingTask && onUpdate) {
      onUpdate(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        quadrant: selectedQuadrant,
      });
    } else {
      onSave({
        title: title.trim(),
        description: description.trim(),
        quadrant: selectedQuadrant,
      });
    }
    onClose();
  };

  const backgroundColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : '#F5F5F5';
  const textColor = isDark ? '#FFFFFF' : '#1C1C1E';
  const secondaryColor = isDark ? '#8E8E93' : '#666666';
  const borderColor = isDark ? '#38383A' : '#E5E5EA';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.container, { backgroundColor }]}>
          <View style={[styles.handle, { backgroundColor: borderColor }]} />
          
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: textColor }]}>
              {editingTask ? 'Edit Task' : 'Add Task'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Feather name="x" size={24} color={secondaryColor} />
            </Pressable>
          </View>

          <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
            <Text style={[styles.label, { color: textColor }]}>Title</Text>
            <TextInput
              ref={inputRef}
              style={[
                styles.input,
                { backgroundColor: surfaceColor, color: textColor, borderColor },
              ]}
              placeholder="What needs to be done?"
              placeholderTextColor={secondaryColor}
              value={title}
              onChangeText={setTitle}
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />

            <Text style={[styles.label, { color: textColor }]}>Description (optional)</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { backgroundColor: surfaceColor, color: textColor, borderColor },
              ]}
              placeholder="Add details..."
              placeholderTextColor={secondaryColor}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />

            <Text style={[styles.label, { color: textColor }]}>Quadrant</Text>
            <View style={styles.quadrantPicker}>
              {QUADRANTS.map((q) => (
                <Pressable
                  key={q.key}
                  style={[
                    styles.quadrantOption,
                    { backgroundColor: q.color + '20', borderColor: q.color },
                    selectedQuadrant === q.key && {
                      backgroundColor: q.color,
                    },
                  ]}
                  onPress={() => setSelectedQuadrant(q.key)}
                >
                  <Feather
                    name={q.icon as 'alert-circle' | 'calendar' | 'users' | 'trash-2'}
                    size={18}
                    color={selectedQuadrant === q.key ? '#FFFFFF' : q.color}
                  />
                  <Text
                    style={[
                      styles.quadrantLabel,
                      { color: selectedQuadrant === q.key ? '#FFFFFF' : q.color },
                    ]}
                    numberOfLines={1}
                  >
                    {q.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              style={[
                styles.saveButton,
                { backgroundColor: QuadrantColors[selectedQuadrant] },
                !title.trim() && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={!title.trim()}
            >
              <Text style={styles.saveButtonText}>
                {editingTask ? 'Update Task' : 'Add Task'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '85%',
    ...Shadows.lg,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128, 128, 128, 0.3)',
  },
  headerTitle: {
    ...Typography.h3,
  },
  form: {
    padding: Spacing.lg,
  },
  label: {
    ...Typography.bodySmall,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  input: {
    ...Typography.body,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  quadrantPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  quadrantOption: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  quadrantLabel: {
    ...Typography.bodySmall,
    fontWeight: '600',
    flex: 1,
  },
  footer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128, 128, 128, 0.3)',
  },
  saveButton: {
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFFFFF',
    ...Typography.body,
    fontWeight: '600',
  },
});
