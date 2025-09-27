import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute } from '@react-navigation/native';

import { useBookStore } from '../../store/bookStore';
import { Book, BookStatus, ConflictPayload } from '../../types/types';
import styles from './styles';

const BookDetailScreen: React.FC = () => {
  const route = useRoute();
  const { bookId, bookkTitle } = route.params;

  const [currentNotes, setCurrentNotes] = useState(book?.notes || '');
  const [currentStatus, setCurrentStatus] = useState<BookStatus>(
    book?.status || 'unread',
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isConflict, setIsConflict] = useState(false);

  const { books, updateBookOptimistic, undoHistory } = useBookStore();
  const book = useMemo(() => books.find(b => b.id === bookId), [books, bookId]);
  const originalBook = useMemo(
    () => undoHistory.get(bookId),
    [undoHistory, bookId],
  );

  useEffect(() => {
    if (book) {
      setCurrentNotes(book.notes);
      setCurrentStatus(book.status);
      setIsConflict(false);
    }
  }, [book]);

  if (!book) {
    return (
      <View style={styles.center}>
        <Text>The Book is not found.</Text>
      </View>
    );
  }

  const handleSave = useCallback(
    async (isConflictResolution = false, resolutionBook?: Book) => {
      if (isSaving) return;

      const notesToSave = resolutionBook?.notes ?? currentNotes;
      const statusToSave = resolutionBook?.status ?? currentStatus;
      const versionToUse = resolutionBook?.version ?? book.version;

      if (
        !isConflictResolution &&
        notesToSave === book.notes &&
        statusToSave === book.status
      ) {
        Alert.alert('No Changes', 'No changes were detected to save.');
        return;
      }

      const updates: Partial<Book> = {
        notes: notesToSave,
        status: statusToSave,
        version: versionToUse,
      };

      setIsSaving(true);
      setIsConflict(false);

      try {
        await updateBookOptimistic(book.id, updates);
      } catch (e) {
        const error = e as any;

        if (error.serverBook && error.clientBook) {
          const conflict: ConflictPayload = error;
          Alert.alert(
            'Sync Conflict ⚠️',
            `Server has updates for this book. What would you like to do?`,
            [
              {
                text: 'Keep Mine',
                onPress: () => resolveConflict('mine', conflict),
              },
              {
                text: 'Take Theirs',
                onPress: () => resolveConflict('theirs', conflict),
                style: 'destructive',
              },
            ],
            { cancelable: false },
          );
          setIsConflict(true);
        } else {
          Alert.alert(
            'Save Failed',
            error.message || 'An unknown error occurred during sync.',
          );
        }
      } finally {
        setIsSaving(false);
      }
    },
    [book, currentNotes, currentStatus, isSaving, updateBookOptimistic],
  );

  const resolveConflict = useCallback(
    (choice: 'mine' | 'theirs', conflict: ConflictPayload) => {
      const bookToSave: Book = {
        ...conflict.serverBook,
        title: conflict.serverBook.title,
        author: conflict.serverBook.author,

        notes:
          choice === 'mine'
            ? conflict.clientBook.notes
            : conflict.serverBook.notes,
        status:
          choice === 'mine'
            ? conflict.clientBook.status
            : conflict.serverBook.status,
      };

      handleSave(true, bookToSave);
    },
    [handleSave],
  );

  const handleUndo = useCallback(() => {
    if (originalBook) {
      setCurrentNotes(originalBook.notes);
      setCurrentStatus(originalBook.status);

      useBookStore.setState(state => ({
        books: state.books.map(b => (b.id === book.id ? originalBook : b)),
      }));

      undoHistory.delete(book.id);
      useBookStore.setState({ undoHistory: new Map(undoHistory) });

      Alert.alert('Undo', 'Local changes have been reverted.');
    }
  }, [book, originalBook, undoHistory]);

  const isUndoAvailable =
    originalBook &&
    (originalBook.notes !== book.notes ||
      originalBook.status !== book.status ||
      originalBook.version !== book.version);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>by {book.author}</Text>
      <Text style={styles.version}>Server Version: {book.version}</Text>
      <Text style={styles.label}>Notes:</Text>
      <TextInput
        style={styles.notesInput}
        multiline
        value={currentNotes}
        onChangeText={setCurrentNotes}
        placeholder="Add your notes here..."
      />

      <Text style={styles.label}>Status:</Text>
      <View style={styles.statusContainer}>
        {['unread', 'reading', 'done'].map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              currentStatus === status && styles.activeStatus,
            ]}
            onPress={() => setCurrentStatus(status as BookStatus)}
            disabled={isSaving}
          >
            <Text
              style={
                currentStatus === status
                  ? styles.activeStatusText
                  : styles.statusText
              }
            >
              {status.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, isSaving && styles.disabledButton]}
        onPress={() => handleSave()}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.saveButtonText}>Save Changes</Text>
        )}
      </TouchableOpacity>

      {isConflict && (
        <Text style={styles.conflictText}>
          A conflict occurred! Please resolve.
        </Text>
      )}

      {isUndoAvailable && (
        <TouchableOpacity
          style={styles.undoButton}
          onPress={handleUndo}
          disabled={isSaving}
        >
          <Text style={styles.undoButtonText}>⬅️ Undo Last Change</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export { BookDetailScreen };
